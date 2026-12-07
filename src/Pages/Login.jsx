import { useState } from "react";
import fundoTravis from "../assets/fundotravis.png";
import { FaEye, FaEyeSlash } from "react-icons/fa6";
import { FaSpotify } from "react-icons/fa";
import Toast from "../components/Toast.jsx";
function Login({ onLogin, onCadastro, error }) {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [loading, setLoading] = useState(false);
  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    try {
      await onLogin({ email: email.trim(), password: senha });
    } catch {
    } finally {
      setLoading(false);
    }
  }
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-black px-4 py-10 text-white">
      <img
        src={fundoTravis}
        alt=""
        className="absolute inset-0 h-full w-full object-cover"
        aria-hidden="true"
      />
      <div className="absolute inset-0 bg-black/65" aria-hidden="true" />
      {error && <Toast message={error} type="error" onClose={() => {}} />}
      <section className="relative z-10 w-full max-w-md rounded-2xl border border-white/10 bg-zinc-900/90 p-8 shadow-2xl backdrop-blur-sm sm:p-10">
        <div className="mb-10 inline-flex items-center gap-2 text-2xl font-bold tracking-tight">
          <FaSpotify className="text-3xl text-blue-500" aria-hidden="true" />{" "}
          Bluefy
        </div>
        <h1 className="text-3xl font-bold">Bem-vindo de volta</h1>
        <p className="mt-2 text-sm text-zinc-400">Entre na sua conta Bluefy.</p>
        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <label htmlFor="email" className="block text-sm font-semibold">
            E-mail
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seuemail@email.com"
              className="mt-2 w-full rounded-lg border border-zinc-600 bg-transparent px-4 py-3 font-normal outline-none transition focus:border-blue-500"
            />
          </label>
          <label htmlFor="password" className="block text-sm font-semibold">
            Senha
            <span className="relative mt-2 block">
              <input
                id="password"
                name="password"
                type={mostrarSenha ? "text" : "password"}
                autoComplete="current-password"
                required
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                placeholder="Sua senha"
                className="w-full rounded-lg border border-zinc-600 bg-transparent px-4 py-3 pr-12 font-normal outline-none transition focus:border-blue-500"
              />
              <button
                type="button"
                onClick={() => setMostrarSenha((v) => !v)}
                aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
                aria-pressed={mostrarSenha}
                className="absolute inset-y-0 right-0 flex items-center px-4 text-zinc-400 hover:text-white"
              >
                {mostrarSenha ? (
                  <FaEyeSlash aria-hidden="true" />
                ) : (
                  <FaEye aria-hidden="true" />
                )}
              </button>
            </span>
          </label>
          <button
            disabled={loading}
            type="submit"
            className="w-full rounded-full bg-blue-500 py-3 font-bold text-black transition hover:scale-[1.02] hover:bg-blue-400 disabled:opacity-60"
          >
            {loading ? "Entrando…" : "Entrar"}
          </button>
        </form>
        <p className="mt-8 text-center text-sm text-zinc-400">
          Ainda não tem conta?{" "}
          <button
            type="button"
            onClick={onCadastro}
            className="font-semibold text-white underline underline-offset-4 hover:text-blue-400"
          >
            Inscreva-se
          </button>
        </p>
      </section>
    </main>
  );
}
export default Login;
