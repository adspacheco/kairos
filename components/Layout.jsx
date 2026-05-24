import { useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import useSWR, { mutate } from "swr";

async function fetchUser(key) {
  const response = await fetch(key);
  if (response.status === 200) {
    return response.json();
  }
  return null;
}

export default function Layout({ children }) {
  return (
    <div className="min-h-svh flex flex-col bg-background">
      <Header />
      <main className="flex-1">{children}</main>
    </div>
  );
}

function Header() {
  const router = useRouter();
  const { data: user, isLoading } = useSWR("/api/v1/user", fetchUser);
  const [loggingOut, setLoggingOut] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/v1/sessions", { method: "DELETE" });
      await mutate("/api/v1/user", null);
      router.push("/");
    } catch {
      console.log("Error");
    }
    setLoggingOut(false);
    setMenuOpen(false);
  }

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto flex items-center justify-between px-6 h-14">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-2 h-2 bg-kairos rounded-full" />
          <span className="font-mono text-sm tracking-tight">KAIRÓS</span>
        </Link>

        <nav className="hidden md:flex items-center gap-6">
          <NavLink
            href="/mercados"
            active={router.pathname.startsWith("/mercados")}
          >
            Mercados
          </NavLink>
          <NavLink href="/sobre" active={router.pathname === "/sobre"}>
            Sobre
          </NavLink>
          <NavLink
            href="/arquitetura"
            active={router.pathname === "/arquitetura"}
          >
            Arquitetura
          </NavLink>
        </nav>

        <button
          className="md:hidden flex flex-col gap-1.5 p-2"
          onClick={() => setMobileNavOpen(!mobileNavOpen)}
          aria-label="Menu"
        >
          <span
            className={`block w-5 h-0.5 bg-foreground transition-transform ${mobileNavOpen ? "rotate-45 translate-y-2" : ""}`}
          />
          <span
            className={`block w-5 h-0.5 bg-foreground transition-opacity ${mobileNavOpen ? "opacity-0" : ""}`}
          />
          <span
            className={`block w-5 h-0.5 bg-foreground transition-transform ${mobileNavOpen ? "-rotate-45 -translate-y-2" : ""}`}
          />
        </button>

        <div className="hidden md:flex items-center gap-4">
          {isLoading ? (
            <div className="w-4 h-4 border border-muted-foreground border-t-transparent rounded-full animate-spin" />
          ) : user ? (
            <div className="relative">
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="flex items-center gap-2 text-sm hover:text-foreground transition-colors"
              >
                <span className="w-7 h-7 flex items-center justify-center bg-surface border border-border text-xs font-mono">
                  {user.username.charAt(0).toUpperCase()}
                </span>
                <span className="hidden sm:inline text-muted-foreground">
                  {user.username}
                </span>
                <ChevronIcon
                  className={`w-3 h-3 text-muted-foreground transition-transform ${menuOpen ? "rotate-180" : ""}`}
                />
              </button>

              {menuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setMenuOpen(false)}
                  />
                  <div className="absolute right-0 top-full mt-2 z-20 w-52 bg-surface border border-border py-1">
                    <div className="px-4 py-3 border-b border-border">
                      <p className="text-sm font-medium">{user.username}</p>
                      <p className="text-xs text-muted-foreground font-mono mt-0.5">
                        {user.email}
                      </p>
                    </div>

                    <MenuItem
                      href="/dashboard"
                      onClick={() => setMenuOpen(false)}
                    >
                      Dashboard
                    </MenuItem>
                    <MenuItem
                      href={`/perfil/${user.username}`}
                      onClick={() => setMenuOpen(false)}
                    >
                      Perfil
                    </MenuItem>
                    <MenuItem href="/conta" onClick={() => setMenuOpen(false)}>
                      Configurações
                    </MenuItem>

                    <div className="border-t border-border mt-1 pt-1">
                      <button
                        onClick={handleLogout}
                        disabled={loggingOut}
                        className="w-full text-left px-4 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-background transition-colors disabled:opacity-50"
                      >
                        {loggingOut ? "Saindo..." : "Sair"}
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <Link
                href="/login"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                Entrar
              </Link>
              <Link
                href="/cadastro"
                className="text-sm px-4 py-2 bg-foreground text-background hover:bg-kairos transition-colors"
              >
                Começar
              </Link>
            </div>
          )}
        </div>
      </div>

      {mobileNavOpen && (
        <div className="fixed inset-0 top-14 z-40 bg-background/95 backdrop-blur-sm md:hidden">
          <div className="flex flex-col items-center gap-6 p-8">
            <Link
              href="/mercados"
              className={`text-xl transition-colors ${router.pathname.startsWith("/mercados") ? "text-kairos" : "text-foreground hover:text-kairos"}`}
              onClick={() => setMobileNavOpen(false)}
            >
              Mercados
            </Link>
            <Link
              href="/sobre"
              className={`text-xl transition-colors ${router.pathname === "/sobre" ? "text-kairos" : "text-foreground hover:text-kairos"}`}
              onClick={() => setMobileNavOpen(false)}
            >
              Sobre
            </Link>
            <Link
              href="/arquitetura"
              className={`text-xl transition-colors ${router.pathname === "/arquitetura" ? "text-kairos" : "text-foreground hover:text-kairos"}`}
              onClick={() => setMobileNavOpen(false)}
            >
              Arquitetura
            </Link>
            <div className="h-px w-16 bg-border my-4" />
            {user ? (
              <>
                <Link
                  href="/dashboard"
                  className="text-xl text-foreground hover:text-kairos transition-colors"
                  onClick={() => setMobileNavOpen(false)}
                >
                  Dashboard
                </Link>
                <Link
                  href={`/perfil/${user.username}`}
                  className="text-xl text-foreground hover:text-kairos transition-colors"
                  onClick={() => setMobileNavOpen(false)}
                >
                  Perfil
                </Link>
                <button
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="text-xl text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
                >
                  {loggingOut ? "Saindo..." : "Sair"}
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-xl text-foreground hover:text-kairos transition-colors"
                  onClick={() => setMobileNavOpen(false)}
                >
                  Entrar
                </Link>
                <Link
                  href="/cadastro"
                  className="text-lg px-6 py-3 bg-kairos text-background font-medium hover:bg-kairos/90 transition-colors"
                  onClick={() => setMobileNavOpen(false)}
                >
                  Começar
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

function NavLink({ href, active, children }) {
  return (
    <Link
      href={href}
      className={`text-sm transition-colors ${
        active
          ? "text-foreground"
          : "text-muted-foreground hover:text-foreground"
      }`}
    >
      {children}
    </Link>
  );
}

function MenuItem({ href, onClick, children }) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className="block px-4 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-background transition-colors"
    >
      {children}
    </Link>
  );
}

function ChevronIcon({ className }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}
