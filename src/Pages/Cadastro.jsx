import { useState } from "react";
import fundoTravis from "../assets/fundotravis.png";
import { FaSpotify } from "react-icons/fa";
import { FaEye, FaEyeSlash } from "react-icons/fa6";
import FormField from "../components/FormField.jsx";
import Button from "../components/Button.jsx";
function Cadastro({ onCadastro, onLogin, error }) {
  const [nome, setNome] = useState(""),
    [email, setEmail] = useState(""),
    [senha, setSenha] = useState(""),
    [confirmarSenha, setConfirmarSenha] = useState(""),
    [mostrarSenha, setMostrarSenha] = useState(false),
    [mostrarConfirmacao, setMostrarConfirmacao] = useState(false),
    [erroSenha, setErroSenha] = useState(""),
    [loading, setLoading] = useState(false);
  async function handleSubmit(event) {
    event.preventDefault();
    if (senha !== confirmarSenha) {
      setErroSenha("As senhas não coincidem. Confira e tente novamente.");
      return;
    }
    setErroSenha("");
    setLoading(true);
    try {
      await onCadastro({
        name: nome.trim(),
        email: email.trim(),
        password: senha,
        password_confirmation: confirmarSenha,
      });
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
      <section className="relative z-10 w-full max-w-md rounded-2xl border border-white/10 bg-zinc-900/90 p-8 shadow-2xl backdrop-blur-sm sm:p-10">
        <div className="mb-10 inline-flex items-center gap-2 text-2xl font-bold tracking-tight">
          <FaSpotify className="text-3xl text-blue-500" aria-hidden="true" />{" "}
          Bluefy
        </div>
        <h1 className="text-3xl font-bold">Criar sua conta</h1>
        <p className="mt-2 text-sm text-zinc-400">
          Preencha os dados para se cadastrar.
        </p>
        {error && (
          <p
            role="alert"
            className="mt-4 rounded-lg border border-red-400/20 bg-red-400/10 p-3 text-sm text-red-200"
          >
            {error}
          </p>
        )}
        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <FormField
            id="nome"
            label="Nome"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="Seu nome"
            autoComplete="name"
          />
          <FormField
            id="email"
            label="E-mail"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="seuemail@email.com"
            autoComplete="email"
          />
          <label htmlFor="senha" className="block text-sm font-semibold">
            Senha
            <span className="relative mt-2 block">
              <input
                id="senha"
                name="senha"
                type={mostrarSenha ? "text" : "password"}
                value={senha}
                onChange={(e) => {
                  setSenha(e.target.value);
                  setErroSenha("");
                }}
                placeholder="Crie uma senha"
                autoComplete="new-password"
                minLength={8}
                required
                className="w-full rounded-lg border border-zinc-600 bg-transparent px-4 py-3 pr-12 font-normal outline-none transition focus:border-blue-500"
              />
              <button
                type="button"
                onClick={() => setMostrarSenha((v) => !v)}
                aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
                className="absolute inset-y-0 right-0 flex items-center px-4 text-zinc-400 hover:text-white"
              >
                {mostrarSenha ? <FaEyeSlash /> : <FaEye />}
              </button>
            </span>
          </label>
          <label
            htmlFor="confirmar-senha"
            className="block text-sm font-semibold"
          >
            Confirmar senha
            <span className="relative mt-2 block">
              <input
                id="confirmar-senha"
                name="confirmar-senha"
                type={mostrarConfirmacao ? "text" : "password"}
                value={confirmarSenha}
                onChange={(e) => {
                  setConfirmarSenha(e.target.value);
                  setErroSenha("");
                }}
                placeholder="Digite a senha novamente"
                autoComplete="new-password"
                required
                className="w-full rounded-lg border border-zinc-600 bg-transparent px-4 py-3 pr-12 font-normal outline-none transition focus:border-blue-500"
              />
              <button
                type="button"
                onClick={() => setMostrarConfirmacao((v) => !v)}
                aria-label={
                  mostrarConfirmacao
                    ? "Ocultar confirmação"
                    : "Mostrar confirmação"
                }
                className="absolute inset-y-0 right-0 flex items-center px-4 text-zinc-400 hover:text-white"
              >
                {mostrarConfirmacao ? <FaEyeSlash /> : <FaEye />}
              </button>
            </span>
          </label>
          {erroSenha && (
            <p role="alert" className="text-sm text-red-400">
              {erroSenha}
            </p>
          )}
          <Button
            disabled={loading}
            type="submit"
            className="w-full py-3 text-black"
          >
            {loading ? "Criando conta…" : "Criar conta"}
          </Button>
        </form>
        <p className="mt-8 text-center text-sm text-zinc-400">
          Já tem uma conta?{" "}
          <button
            type="button"
            onClick={onLogin}
            className="font-semibold text-white underline underline-offset-4 hover:text-blue-400"
          >
            Entrar
          </button>
        </p>
      </section>
    </main>
  );
}
export default Cadastro;
