"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { hojeBahia, porExtenso } from "../lib/agenda";
import { supabase } from "../lib/supabase";

export default function MinhasSessoes() {
  const [lista, setLista] = useState(null);
  const [erro, setErro] = useState(false);

  useEffect(() => {
    const db = supabase();
    db.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) return setErro(true);
      const { data, error } = await db.from("sessoes").select("id, dia, hora, pago, link")
        .eq("cliente_id", user.id).eq("status", "marcada").order("dia").order("hora");
      if (error) return setErro(true);
      setLista(data);
    });
  }, []);

  if (erro) return <p role="alert" className="font-semibold text-[#9b1c1c]">Não foi possível carregar suas sessões.</p>;
  if (!lista) return <p className="text-soft">Carregando…</p>;

  const hoje = hojeBahia();
  const proximas = lista.filter((s) => s.dia >= hoje);
  const passadas = lista.filter((s) => s.dia < hoje).reverse();

  return (
    <>
      {proximas.length === 0 && <p className="text-soft">Você ainda não tem sessão marcada.</p>}
      {proximas.map((s) => (
        <section key={s.id} className="flex flex-col gap-3 rounded-3xl bg-plum p-5 text-white">
          <span className={`inline-flex self-start rounded-full px-3 py-0.5 text-sm font-bold ${s.pago ? "bg-mint text-mint-ink" : "bg-sand text-sand-ink"}`}>
            {s.pago ? "Pago e confirmado" : "Aguardando pagamento"}
          </span>
          <p className="font-display text-3xl font-semibold leading-tight">{porExtenso(s.dia)}<br />às {s.hora}</p>
          <p className="text-[#e7daf3]">Terapia Holística e Integrativa · online</p>
          {s.link
            ? <a href={s.link} target="_blank" rel="noreferrer" className="btn bg-white text-ink">Entrar na sessão</a>
            : <p className="text-sm text-[#e7daf3]">O botão para entrar na sessão aparece aqui quando o link for adicionado.</p>}
        </section>
      ))}

      {passadas.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="eyebrow">Histórico</h2>
          {passadas.map((s) => (
            <div key={s.id} className="card !rounded-2xl px-4 py-3">
              <div className="font-bold">{porExtenso(s.dia)} · {s.hora}</div>
              <div className="text-sm text-soft">Terapia Holística e Integrativa</div>
            </div>
          ))}
        </section>
      )}

      <div className="grid grid-cols-2 gap-2">
        <a href="https://wa.me/5571988731566?text=Ol%C3%A1%2C%20Cris!%20Preciso%20remarcar%20minha%20sess%C3%A3o." target="_blank" rel="noreferrer" className="btn btn-soft">Remarcar</a>
        <Link href="/agendar" className="btn btn-primary">Nova sessão</Link>
      </div>
    </>
  );
}
