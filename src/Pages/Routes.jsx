import { useEffect, useState } from "react";
import Home from "./Home.jsx";
import Login from "./Login.jsx";
import Cadastro from "./Cadastro.jsx";
import { MusicPlayerProvider } from "../contexts/MusicPlayerContext.jsx";
import {
  apiRequest,
  clearToken,
  getToken,
  saveToken,
} from "../services/bluefyApi.js";
import Swal from "sweetalert2";

function mensagemErro(error) {
  return error?.message === "Failed to fetch"
    ? "Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente."
    : error?.message || "Ocorreu um erro. Tente novamente.";
}

function Routes() {
  const [pagina, setPagina] = useState(window.location.pathname);
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [error, setError] = useState("");
  const isAuthenticated = Boolean(user);

  function navegar(path, { replace = false } = {}) {
    if (replace) window.history.replaceState({}, "", path);
    else window.history.pushState({}, "", path);
    setPagina(path.split("?")[0]);
  }

  useEffect(() => {
    const update = () => setPagina(window.location.pathname);
    window.addEventListener("popstate", update);
    return () => window.removeEventListener("popstate", update);
  }, []);

  useEffect(() => {
    if (!getToken()) {
      setAuthReady(true);
      return;
    }
    apiRequest("/user")
      .then((result) => setUser(result.data))
      .catch(() => {
        clearToken();
        setUser(null);
      })
      .finally(() => setAuthReady(true));
  }, []);

  useEffect(() => {
    if (!["/", "/login", "/cadastro", "/home"].includes(pagina)) {
      navegar("/login", { replace: true });
      return;
    }
    if (!authReady) return;
    if (pagina === "/home" && !isAuthenticated)
      navegar("/login", { replace: true });
    if ((pagina === "/" || pagina === "/login") && isAuthenticated)
      navegar("/home", { replace: true });
  }, [pagina, isAuthenticated, authReady]);

  async function login(credentials) {
    setError("");
    try {
      const result = await apiRequest("/login", {
        method: "POST",
        body: credentials,
        auth: false,
      });
      saveToken(result.token);
      setUser(result.user);
      navegar("/home");
    } catch (e) {
      setError(mensagemErro(e));
      throw e;
    }
  }

  async function register(data) {
    setError("");
    try {
      const result = await apiRequest("/register", {
        method: "POST",
        body: data,
        auth: false,
      });
      saveToken(result.token);
      setUser(result.user);
      navegar("/home");
    } catch (e) {
      const message = e.message.toLowerCase();
      setError(
        message.includes("email") &&
          (message.includes("already been taken") ||
            message.includes("already taken"))
          ? "Este e-mail já está sendo utilizado."
          : mensagemErro(e),
      );
      throw e;
    }
  }

  async function logout() {
    const { isConfirmed } = await Swal.fire({
      title: "Sair da conta?",
      text: "Tem certeza de que deseja sair?",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Sim, sair",
      cancelButtonText: "Cancelar",
      reverseButtons: true,
      background: "#071426",
      color: "#ffffff",
      confirmButtonColor: "#3b82f6",
      cancelButtonColor: "#334155",
    });
    if (!isConfirmed) return;
    try {
      await apiRequest("/logout", { method: "POST" });
    } catch {}
    clearToken();
    setUser(null);
    navegar("/login");
  }

  if (!authReady) {
    return (
      <main
        aria-label="Carregando Bluefy"
        className="grid min-h-screen place-items-center bg-black text-white"
      >
        <div
          className="flex items-center gap-3 text-sm text-zinc-300"
          role="status"
        >
          <span
            className="h-5 w-5 animate-spin rounded-full border-2 border-blue-400/30 border-t-blue-400"
            aria-hidden="true"
          />
          Carregando Bluefy
        </div>
      </main>
    );
  }
  if (pagina === "/home")
    return isAuthenticated ? (
      <MusicPlayerProvider>
        <Home user={user} onLogout={logout} />
      </MusicPlayerProvider>
    ) : null;
  if (pagina === "/cadastro")
    return (
      <Cadastro
        onCadastro={register}
        onLogin={() => navegar("/login")}
        error={error}
      />
    );
  return (
    <Login
      onLogin={login}
      onCadastro={() => navegar("/cadastro")}
      error={error}
      onClearError={() => setError("")}
    />
  );
}
export default Routes;
