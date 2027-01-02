"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import CartaoAcesso from "../../components/CartaoAcesso";
import { supabase } from "../../lib/supabase";
import { sairPerfil } from "../../lib/foto";

export default function NovaSenha() {
  const chaves = useRef(null);
  const [estado, setEstado] = useState("abrindo"); // abrindo | formulario | invalido | pronto
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  // O link do e-mail traz as chaves depois do "#". Guardamos na memória e limpamos o endereço.
  useEffect(() => {
    if (chaves.current) return;
    const dados = new URLSearchParams(window.location.hash.slice(1));
    const access_token = dados.get("access_token");
    const refresh_token = dados.get("refresh_token");
    if (!access_token || !refresh_token || dados.get("type") !== "recovery") return setEstado("invalido");
    chaves.current = { access_token, refresh_token };
    window.history.replaceState(null, "", window.location.pathname);
    setEstado("formulario");
  }, []);

  async function salvar(e) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const nova = String(f.get("nova")), repetida = String(f.get("repetida"));
    setErro("");
    if (nova.length < 8) return setErro("A nova senha precisa ter pelo menos 8 caracteres.");
    if (nova !== repetida) return setErro("A repetição não confere com a nova senha.");
    setEnviando(true);
    const db = supabase();
    const sessao = await db.auth.setSession(chaves.current);
    if (sessao.error) {
      setEnviando(false);
      return setEstado("invalido");
    }
    const { error } = await db.auth.updateUser({ password: nova });
    if (error) {
      setEnviando(false);
      return setErro("Não foi possível salvar. Escolha uma senha diferente da anterior.");
    }
    await sairPerfil();
    setEstado("pronto");
  }

  return (
    <CartaoAcesso titulo="Nova senha" texto="Escolha uma senha com pelo menos 8 caracteres.">
      {estado === "abrindo" && <p className="text-center text-soft">Abrindo…</p>}
      {estado === "invalido" && (
        <>
          <p role="alert" className="rounded-xl bg-sand px-4 py-3 text-sm text-sand-ink">Esse link venceu ou já foi usado.</p>
          <Link href="/esqueci-senha" className="btn btn-primary">Pedir um novo link</Link>
        </>
      )}
      {estado === "pronto" && (
        <>
          <p role="status" className="rounded-xl bg-mint px-4 py-3 text-sm text-mint-ink">Senha alterada. Entre com a nova senha.</p>
          <a href="/login" className="btn btn-primary">Entrar</a>
        </>
      )}
      {estado === "formulario" && (
        <form onSubmit={salvar} className="flex flex-col gap-4">
          {[["nova", "Nova senha"], ["repetida", "Repita a nova senha"]].map(([id, rotulo]) => (
            <div key={id} className="flex flex-col gap-1">
              <label htmlFor={id} className="text-sm text-ink/90">{rotulo}</label>
              <input id={id} name={id} type="password" autoComplete="new-password" className="input" required />
            </div>
          ))}
          {erro && <p role="alert" className="font-semibold text-[#9b1c1c]">{erro}</p>}
          <button type="submit" disabled={enviando} className="btn btn-primary disabled:opacity-60">{enviando ? "Aguarde…" : "Salvar senha"}</button>
        </form>
      )}
    </CartaoAcesso>
  );
}
