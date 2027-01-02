"use client";

import { useState } from "react";
import { createClient } from "@supabase/supabase-js";
import CartaoAcesso from "../../components/CartaoAcesso";
import { SUPABASE_URL, SUPABASE_KEY } from "../../lib/supabase";

export default function EsqueciSenha() {
  const [erro, setErro] = useState("");
  const [enviado, setEnviado] = useState(false);
  const [enviando, setEnviando] = useState(false);

  async function enviar(e) {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email") || "").trim().toLowerCase();
    setErro("");
    setEnviando(true);
    // Fluxo "implicit": o link do e-mail funciona mesmo se for aberto em outro navegador ou aparelho.
    const db = createClient(SUPABASE_URL, SUPABASE_KEY, {
      auth: { flowType: "implicit", persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: "cris-recuperar" },
    });
    const { error } = await db.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/nova-senha` });
    setEnviando(false);
    if (error) {
      return setErro(/rate limit|security purposes/i.test(error.message)
        ? "Muitas tentativas. Aguarde alguns minutos e tente de novo."
        : "Não foi possível enviar o e-mail agora. Fale com a gente pelo WhatsApp.");
    }
    setEnviado(true);
  }

  return (
    <CartaoAcesso titulo="Esqueci minha senha" texto="Informe seu e-mail para receber o link de uma nova senha.">
      {enviado ? (
        <p role="status" className="rounded-xl bg-mint px-4 py-3 text-sm text-mint-ink">
          Se esse e-mail tiver conta, o link chega em alguns minutos. Olhe também a caixa de spam.
        </p>
      ) : (
        <form onSubmit={enviar} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label htmlFor="email" className="text-sm text-ink/90">E-mail</label>
            <input id="email" name="email" type="email" autoComplete="email" placeholder="voce@email.com" className="input" required />
          </div>
          {erro && <p role="alert" className="font-semibold text-[#9b1c1c]">{erro}</p>}
          <button type="submit" disabled={enviando} className="btn btn-primary disabled:opacity-60">{enviando ? "Aguarde…" : "Enviar link"}</button>
        </form>
      )}
    </CartaoAcesso>
  );
}
