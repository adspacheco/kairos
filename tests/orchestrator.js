// Módulo utilitário que centraliza operações comuns dos testes de integração.
// Em vez de cada arquivo de teste repetir setup (esperar serviços, limpar banco,
// criar usuários), o orchestrator expõe métodos prontos para isso.
//
// Uso típico nos testes:
//   beforeAll(async () => {
//     await orchestrator.waitForAllServices();
//     await orchestrator.clearDatabase();
//     await orchestrator.runPendingMigrations();
//   });
import retry from "async-retry";
import { faker } from "@faker-js/faker";
import database from "infra/database.js";
import migrator from "models/migrator.js";
import user from "models/user.js";
import session from "models/session.js";
import activation from "models/activation.js";
import app from "models/app.js";
import offer from "models/offer.js";
import demand from "models/demand.js";
import match from "models/match.js";
import contract from "models/contract.js";
import webserver from "infra/webserver";

// URL da interface HTTP do MailCatcher para consultar e deletar emails.
// A porta SMTP (1025) é usada pelo nodemailer para enviar; esta aqui
// é a porta HTTP (1080) usada para inspecionar os emails recebidos.
const emailHttpUrl = `http://${process.env.EMAIL_HTTP_HOST}:${process.env.EMAIL_HTTP_PORT}`;

/**
 * Aguarda todos os serviços necessários estarem prontos antes de rodar os testes.
 *
 * Usa a biblioteca `async-retry` para ficar tentando até que cada
 * serviço responda com sucesso, evitando que os testes rodem antes
 * da infraestrutura estar de pé.
 */
async function waitForAllServices() {
  await waitForWebServer();
  await waitForEmailServer();

  /**
   * Aguarda o Web Server (Next.js) estar respondendo na porta 3000.
   *
   * Usa `async-retry` configurado com até 100 tentativas e intervalo
   * máximo de 1 segundo entre elas. Internamente, delega para
   * `fetchStatusPage` a verificação de cada tentativa.
   *
   * @returns {Promise<void>} Resolve quando o servidor responde com status 200.
   */
  async function waitForWebServer() {
    return retry(fetchStatusPage, {
      retries: 100,
      maxTimeout: 1000,
    });

    /**
     * Faz um fetch no endpoint `/api/v1/status` e verifica se o servidor
     * respondeu com HTTP 200.
     *
     * Se o status for diferente de 200 (ou o fetch falhar porque o servidor
     * ainda não subiu), lança um erro — e o `async-retry` captura esse erro
     * e tenta novamente, até esgotar as tentativas configuradas.
     *
     * @throws {Error} Lança erro se o status da resposta não for 200, sinalizando ao `async-retry` que deve tentar novamente.
     */
    async function fetchStatusPage() {
      const response = await fetch(`${webserver.origin}/api/v1/status`);

      if (response.status !== 200) {
        throw Error();
      }
    }
  }
}

/**
 * Aguarda o servidor de email (MailCatcher) estar respondendo.
 *
 * Usa `async-retry` configurado com até 100 tentativas e intervalo
 * máximo de 1 segundo entre elas.
 *
 * @returns {Promise<void>} Resolve quando o servidor responde com status 200.
 */
async function waitForEmailServer() {
  return retry(fetchEmailPage, {
    retries: 100,
    maxTimeout: 1000,
  });

  /**
   * Faz um fetch na interface HTTP do MailCatcher e verifica se
   * respondeu com HTTP 200.
   *
   * @throws {Error} Lança erro se o status não for 200, sinalizando ao `async-retry` que deve tentar novamente.
   */
  async function fetchEmailPage() {
    const response = await fetch(emailHttpUrl);

    if (response.status !== 200) {
      throw Error();
    }
  }
}

/**
 * Limpa completamente o banco de dados, removendo todas as tabelas,
 * funções e dados existentes.
 *
 * Faz isso derrubando o schema `public` inteiro com `CASCADE`
 * (que remove tudo dentro dele em cadeia) e recriando-o vazio logo
 * em seguida, deixando o banco no estado inicial para o próximo teste.
 *
 * @returns {Promise<void>}
 *
 * @example
 * await orchestrator.clearDatabase();
 * await orchestrator.runPendingMigrations(); // recria as tabelas do zero
 */
async function clearDatabase() {
  await database.query("drop schema public cascade; create schema public;");
}

/**
 * Deleta todos os emails do MailCatcher.
 *
 * Útil para limpar a caixa de entrada entre testes,
 * garantindo que `getLastEmail` retorne apenas emails
 * gerados pelo teste atual.
 *
 * @returns {Promise<void>}
 */
async function deleteAllEmails() {
  await fetch(`${emailHttpUrl}/messages`, {
    method: "DELETE",
  });
}

/**
 * Retorna o último email recebido pelo MailCatcher, incluindo o corpo em texto plano.
 *
 * Busca a lista de mensagens, pega a última, e faz uma segunda
 * requisição para obter o conteúdo em texto plano (`.plain`),
 * anexando-o ao objeto como propriedade `text`.
 *
 * @returns {Promise<object>} Objeto do email com metadados do MailCatcher e propriedade `text` com o corpo em texto plano.
 *
 * @example
 * await orchestrator.deleteAllEmails();
 * // ... ação que dispara um email ...
 * const email = await orchestrator.getLastEmail();
 * console.log(email.text); // corpo do email em texto plano
 */
async function getLastEmail() {
  const emailListResponse = await fetch(`${emailHttpUrl}/messages`);
  const emailListBody = await emailListResponse.json();
  const lastEmailItem = emailListBody.pop();

  if (!lastEmailItem) {
    return null;
  }

  const emailTextResponse = await fetch(
    `${emailHttpUrl}/messages/${lastEmailItem.id}.plain`,
  );
  const emailTextBody = await emailTextResponse.text();

  lastEmailItem.text = emailTextBody;
  return lastEmailItem;
}

/**
 * Executa as migrações pendentes no banco de testes.
 *
 * @returns {Promise<void>}
 */
async function runPendingMigrations() {
  await migrator.runPendingMigrations();
}

/**
 * Cria um usuário no banco com dados gerados automaticamente pelo Faker.
 *
 * Cada campo (username, email, password) tem um valor padrão gerado,
 * mas pode ser sobrescrito via `userObject` — útil quando o teste
 * precisa de um valor específico (ex: testar username duplicado).
 *
 * O `replace(/[_.-]/g, "")` remove caracteres especiais que o Faker
 * pode gerar no username mas que não são válidos para o nosso sistema.
 *
 * @param {object} [userObject] - Campos opcionais para sobrescrever os padrões.
 * @param {string} [userObject.username] - Username desejado (padrão: gerado pelo Faker).
 * @param {string} [userObject.email] - Email desejado (padrão: gerado pelo Faker).
 * @param {string} [userObject.password] - Senha desejada (padrão: "validpassword").
 * @returns {Promise<import("models/user.js").User>} Objeto do usuário criado no banco.
 *
 * @example
 * // Usuário com dados aleatórios
 * const user = await orchestrator.createUser();
 *
 * @example
 * // Usuário com username específico
 * const user = await orchestrator.createUser({ username: "meunome" });
 */
async function createUser(userObject) {
  return await user.create({
    username:
      userObject?.username || faker.internet.username().replace(/[_.-]/g, ""),
    email: userObject?.email || faker.internet.email(),
    password: userObject?.password || "validpassword",
  });
}

/**
 * Cria uma sessão para o usuário informado.
 *
 * Wrapper sobre `session.create()` para simplificar a criação
 * de sessões nos testes sem repetir imports.
 *
 * @param {import("models/user.js").User} activeUser - Objeto do usuário dono da sessão.
 * @returns {Promise<import("models/session.js").Session>} Objeto da sessão criada.
 *
 * @example
 * const user = await orchestrator.createUser();
 * const session = await orchestrator.createSession(user);
 */
async function createSession(activeUser) {
  return await session.create(activeUser.id);
}

/**
 * Extrai o primeiro UUID encontrado em uma string de texto.
 *
 * Útil para capturar tokens de ativação ou IDs de sessão
 * presentes no corpo de emails enviados pelo sistema.
 *
 * @param {string} text - Texto onde o UUID será procurado.
 * @returns {string|null} UUID encontrado, ou null se não houver nenhum.
 *
 * @example
 * const email = await orchestrator.getLastEmail();
 * const tokenId = orchestrator.extractUUID(email.text);
 */
function extractUUID(text) {
  const match = text.match(/[0-9a-fA-F-]{36}/);
  return match ? match[0] : null;
}

/**
 * Ativa a conta de um usuário inativo, concedendo permissão de login.
 *
 * Wrapper sobre `activation.activateUserByUserId()` para simplificar
 * a ativação de contas nos testes sem repetir imports.
 *
 * @param {import("models/user.js").User} inactiveUser - Objeto do usuário a ser ativado.
 * @returns {Promise<import("models/user.js").User>} Objeto do usuário com as features atualizadas.
 *
 * @example
 * const user = await orchestrator.createUser();
 * await orchestrator.activateUser(user);
 */
async function activateUser(inactiveUser) {
  return await activation.activateUserByUserId(inactiveUser.id);
}

/**
 * Adiciona features (permissões) a um usuário existente.
 *
 * Wrapper sobre `user.addFeatures()` para simplificar a adição
 * de permissões nos testes sem repetir imports.
 *
 * @param {import("models/user.js").User} userObject - Objeto do usuário que receberá as features.
 * @param {string[]} features - Features a serem adicionadas (ex: ["update:user:others"]).
 * @returns {Promise<import("models/user.js").User>} Objeto do usuário com as features atualizadas.
 *
 * @example
 * const user = await orchestrator.createUser();
 * await orchestrator.addFeaturesToUser(user, ["update:user:others"]);
 */
async function addFeaturesToUser(userObject, features) {
  const updatedUser = await user.addFeatures(userObject.id, features);
  return updatedUser;
}

/**
 * Cria um app (mercado) no banco com dados gerados automaticamente ou customizados.
 *
 * @param {object} [appObject] - Campos opcionais para sobrescrever os padrões.
 * @returns {Promise<import("models/app.js").App>} Objeto do app criado no banco.
 */
async function createApp(appObject) {
  const defaultApp = {
    slug: appObject?.slug || faker.lorem.slug(),
    name: appObject?.name || faker.company.name(),
    description: appObject?.description || faker.lorem.sentence(),
    offer_schema: appObject?.offer_schema || {
      type: "object",
      properties: {
        title: { type: "string" },
      },
    },
    demand_schema: appObject?.demand_schema || {
      type: "object",
      properties: {
        title: { type: "string" },
      },
    },
    matching_rules: appObject?.matching_rules || [],
    config: appObject?.config || {},
  };

  return await app.create(defaultApp);
}

/**
 * Cria uma oferta no banco com dados gerados automaticamente ou customizados.
 *
 * @param {object} offerObject - Campos da oferta.
 * @param {string} offerObject.app_id - UUID do app (obrigatório).
 * @param {string} offerObject.user_id - UUID do usuário (obrigatório).
 * @param {object} [offerObject.data] - Dados da oferta.
 * @param {string} [offerObject.status] - Status da oferta.
 * @returns {Promise<import("models/offer.js").Offer>} Objeto da oferta criada.
 */
async function createOffer(offerObject) {
  return await offer.create({
    app_id: offerObject.app_id,
    user_id: offerObject.user_id,
    data: offerObject.data || { title: faker.commerce.productName() },
    status: offerObject.status || "active",
    metadata: offerObject.metadata || {},
  });
}

/**
 * Cria uma demanda no banco com dados gerados automaticamente ou customizados.
 *
 * @param {object} demandObject - Campos da demanda.
 * @param {string} demandObject.app_id - UUID do app (obrigatório).
 * @param {string} demandObject.user_id - UUID do usuário (obrigatório).
 * @param {object} [demandObject.data] - Dados da demanda.
 * @param {string} [demandObject.status] - Status da demanda.
 * @returns {Promise<import("models/demand.js").Demand>} Objeto da demanda criada.
 */
async function createDemand(demandObject) {
  return await demand.create({
    app_id: demandObject.app_id,
    user_id: demandObject.user_id,
    data: demandObject.data || { title: faker.commerce.productName() },
    status: demandObject.status || "open",
    metadata: demandObject.metadata || {},
    expires_at: demandObject.expires_at || null,
  });
}

/**
 * Cria um match no banco com dados fornecidos.
 *
 * @param {object} matchObject - Campos do match.
 * @param {string} matchObject.offer_id - UUID da oferta (obrigatório).
 * @param {string} matchObject.demand_id - UUID da demanda (obrigatório).
 * @param {string} matchObject.proposer_id - UUID do proposer (obrigatório).
 * @param {string} [matchObject.message] - Mensagem opcional.
 * @param {object} [matchObject.terms] - Termos negociados.
 * @returns {Promise<import("models/match.js").Match>} Objeto do match criado.
 */
async function createMatch(matchObject) {
  return await match.create({
    offer_id: matchObject.offer_id,
    demand_id: matchObject.demand_id,
    proposer_id: matchObject.proposer_id,
    message: matchObject.message || null,
    terms: matchObject.terms || {},
    metadata: matchObject.metadata || {},
  });
}

/**
 * Cria um contrato a partir de um match aceito.
 *
 * @param {object} contractObject - Campos do contrato.
 * @param {string} contractObject.match_id - UUID do match aceito (obrigatório).
 * @param {object} [contractObject.terms] - Termos do contrato.
 * @param {object} [contractObject.metadata] - Metadados adicionais.
 * @returns {Promise<import("models/contract.js").Contract>} Objeto do contrato criado.
 */
async function createContract(contractObject) {
  return await contract.createFromMatch({
    match_id: contractObject.match_id,
    terms: contractObject.terms || {},
    metadata: contractObject.metadata || {},
  });
}

const orchestrator = {
  waitForAllServices,
  clearDatabase,
  runPendingMigrations,
  createUser,
  createSession,
  deleteAllEmails,
  getLastEmail,
  extractUUID,
  activateUser,
  addFeaturesToUser,
  createApp,
  createOffer,
  createDemand,
  createMatch,
  createContract,
};

export default orchestrator;
