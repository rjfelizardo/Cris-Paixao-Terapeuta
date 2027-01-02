"use client";

import { useState } from "react";
import { supabase } from "../lib/supabase";

export default function TrocarSenha({ email }) {
  const [aberto, setAberto] = useState(false);
  const [erro, setErro] = useState("");
  const [ok, setOk] = useState(false);
  const [enviando, setEnviando] = useState(false);

  async function trocar(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const atual = String(f.get("atual")), nova = String(f.get("nova")), repetida = String(f.get("repetida"));
    setErro("");
    setOk(false);
    if (nova.length < 8) return setErro("A nova senha precisa ter pelo menos 8 caracteres.");
    if (nova !== repetida) return setErro("A repetição não confere com a nova senha.");
    setEnviando(true);
    const db = supabase();
    const conferencia = await db.auth.signInWithPassword({ email, password: atual });
    if (conferencia.error) {
      setEnviando(false);
      return setErro("A senha atual não confere.");
    }
    const { error } = await db.auth.updateUser({ password: nova });
    setEnviando(false);
    if (error) return setErro("Não foi possível trocar a senha. Escolha uma senha diferente da atual.");
    form.reset();
    setAberto(false);
    setOk(true);
  }

  return (
    <section className="card flex flex-col gap-3 p-6" aria-labelledby="t-seg">
      <h2 id="t-seg" className="font-display text-xl font-semibold">Segurança</h2>
      {ok && <p role="status" className="rounded-xl bg-mint px-4 py-3 text-sm text-mint-ink">Senha alterada.</p>}
      {!aberto ? (
        <button type="button" onClick={() => { setAberto(true); setOk(false); }} className="btn btn-soft self-start">Alterar senha</button>
      ) : (
        <form onSubmit={trocar} className="flex flex-col gap-3">
          {[["atual", "Senha atual", "current-password"], ["nova", "Nova senha", "new-password"], ["repetida", "Repita a nova senha", "new-password"]].map(([id, rotulo, auto]) => (
            <div key={id} className="flex flex-col gap-1">
              <label htmlFor={`s-${id}`} className="text-sm font-semibold">{rotulo}</label>
              <input id={`s-${id}`} name={id} type="password" autoComplete={auto} className="input" required />
            </div>
          ))}
          {erro && <p role="alert" className="font-semibold text-[#9b1c1c]">{erro}</p>}
          <div className="flex gap-2">
            <button type="submit" disabled={enviando} className="btn btn-primary disabled:opacity-60">{enviando ? "Aguarde…" : "Salvar senha"}</button>
            <button type="button" onClick={() => { setAberto(false); setErro(""); }} className="btn btn-soft">Cancelar</button>
          </div>
        </form>
      )}
    </section>
  );
}
