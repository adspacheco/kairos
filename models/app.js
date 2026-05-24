import database from "infra/database.js";
import { NotFoundError, ValidationError } from "infra/errors.js";

/**
 * @typedef {object} App
 * @property {string} id - UUID do app.
 * @property {string} slug - Identificador único (ex: "gigs", "ecommerce").
 * @property {string} name - Nome legível do mercado.
 * @property {string} description - Descrição do mercado.
 * @property {object} offer_schema - JSON Schema para validar offers.
 * @property {object} demand_schema - JSON Schema para validar demands.
 * @property {object[]} matching_rules - Regras de matching.
 * @property {object} config - Configurações extras.
 * @property {boolean} is_active - Se o app está ativo.
 * @property {Date} created_at - Timestamp UTC da criação.
 * @property {Date} updated_at - Timestamp UTC da última atualização.
 */

/**
 * Busca um único app pelo ID.
 *
 * @param {string} id - UUID do app.
 * @returns {Promise<App>} Objeto do app encontrado.
 * @throws {NotFoundError} Se nenhum app for encontrado.
 */
async function findOneById(id) {
  const results = await database.query({
    text: `
      SELECT
        *
      FROM
        apps
      WHERE
        id = $1
      LIMIT
        1
      ;`,
    values: [id],
  });

  if (results.rowCount === 0) {
    throw new NotFoundError({
      message: "O app informado não foi encontrado no sistema.",
      action: "Verifique se o id está correto.",
    });
  }

  return results.rows[0];
}

/**
 * Busca um único app pelo slug (case-insensitive).
 *
 * @param {string} slug - Slug do app (ex: "gigs").
 * @returns {Promise<App>} Objeto do app encontrado.
 * @throws {NotFoundError} Se nenhum app for encontrado.
 */
async function findOneBySlug(slug) {
  const results = await database.query({
    text: `
      SELECT
        *
      FROM
        apps
      WHERE
        LOWER(slug) = LOWER($1)
      LIMIT
        1
      ;`,
    values: [slug],
  });

  if (results.rowCount === 0) {
    throw new NotFoundError({
      message: "O app informado não foi encontrado no sistema.",
      action: "Verifique se o slug está correto.",
    });
  }

  return results.rows[0];
}

/**
 * Lista todos os apps ativos.
 *
 * @returns {Promise<App[]>} Array de apps.
 */
async function findAll() {
  const results = await database.query({
    text: `
      SELECT
        *
      FROM
        apps
      WHERE
        is_active = true
      ORDER BY
        name ASC
      ;`,
  });

  return results.rows;
}

/**
 * Cria um novo app (mercado).
 *
 * @param {object} appInputValues
 * @param {string} appInputValues.slug
 * @param {string} appInputValues.name
 * @param {string} [appInputValues.description]
 * @param {object} appInputValues.offer_schema
 * @param {object} appInputValues.demand_schema
 * @param {object[]} [appInputValues.matching_rules]
 * @param {object} [appInputValues.config]
 * @returns {Promise<App>} Objeto do app criado.
 * @throws {ValidationError} Se o slug já existir.
 */
async function create(appInputValues) {
  await validateUniqueSlug(appInputValues.slug);

  const results = await database.query({
    text: `
      INSERT INTO apps (
        slug,
        name,
        description,
        offer_schema,
        demand_schema,
        matching_rules,
        config
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
      ;`,
    values: [
      appInputValues.slug,
      appInputValues.name,
      appInputValues.description || null,
      JSON.stringify(appInputValues.offer_schema),
      JSON.stringify(appInputValues.demand_schema),
      JSON.stringify(appInputValues.matching_rules || []),
      JSON.stringify(appInputValues.config || {}),
    ],
  });

  return results.rows[0];
}

/**
 * Atualiza um app existente.
 *
 * @param {string} id - UUID do app.
 * @param {object} appInputValues - Campos a serem atualizados.
 * @returns {Promise<App>} Objeto do app atualizado.
 * @throws {NotFoundError} Se o app não for encontrado.
 * @throws {ValidationError} Se o novo slug já estiver em uso.
 */
async function update(id, appInputValues) {
  const currentApp = await findOneById(id);

  if ("slug" in appInputValues && appInputValues.slug !== currentApp.slug) {
    await validateUniqueSlug(appInputValues.slug);
  }

  const appWithNewValues = { ...currentApp, ...appInputValues };

  const results = await database.query({
    text: `
      UPDATE apps
      SET
        slug = $2,
        name = $3,
        description = $4,
        offer_schema = $5,
        demand_schema = $6,
        matching_rules = $7,
        config = $8,
        is_active = $9,
        updated_at = timezone('utc', now())
      WHERE
        id = $1
      RETURNING *
      ;`,
    values: [
      appWithNewValues.id,
      appWithNewValues.slug,
      appWithNewValues.name,
      appWithNewValues.description,
      JSON.stringify(appWithNewValues.offer_schema),
      JSON.stringify(appWithNewValues.demand_schema),
      JSON.stringify(appWithNewValues.matching_rules),
      JSON.stringify(appWithNewValues.config),
      appWithNewValues.is_active,
    ],
  });

  return results.rows[0];
}

/**
 * @private
 * Verifica se já existe um app com o mesmo slug.
 *
 * @param {string} slug
 * @throws {ValidationError} Se o slug já estiver em uso.
 */
async function validateUniqueSlug(slug) {
  const results = await database.query({
    text: `
      SELECT slug
      FROM apps
      WHERE LOWER(slug) = LOWER($1)
      ;`,
    values: [slug],
  });

  if (results.rowCount > 0) {
    throw new ValidationError({
      message: "O slug informado já está sendo utilizado.",
      action: "Utilize outro slug para criar o app.",
    });
  }
}

const app = {
  findOneById,
  findOneBySlug,
  findAll,
  create,
  update,
};

export default app;
