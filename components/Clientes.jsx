"use client";

import { useEffect, useState } from "react";
import { brl, hojeBahia, porExtenso } from "../lib/agenda";
import { supabase } from "../lib/supabase";

const soma = (lista) => lista.reduce((t, s) => t + Number(s.valor), 0);

function linkWhats(n) {
  const d = String(n || "").replace(/\D/g, "");
  if (d.length < 10) return "";
  return `https://wa.me/${d.length <= 11 ? "55" : ""}${d}`;
}

export default function Clientes() {
  const [clientes, setClientes] = useState(null);
  const [busca, setBusca] = useState("");
  const [aberto, setAberto] = useState("");
  const [erro, setErro] = useState(false);

  useEffect(() => {
    supabase().from("perfis")
      .select("id, nome, email, whatsapp, sessoes(id, dia, hora, status, pago, valor)")
      .eq("papel", "cliente").order("nome")
      .then(({ data, error }) => (error ? setErro(true) : setClientes(data)));
  }, []);

  if (erro) return <p role="alert" className="font-semibold text-[#9b1c1c]">Não foi possível carregar os clientes. Atualize a página.</p>;

  const termo = busca.trim().toLowerCase();
  const visiveis = (clientes || []).filter((c) => `${c.nome} ${c.email} ${c.whatsapp}`.toLowerCase().includes(termo));
  const hoje = hojeBahia();

  return (
    <>
      <div>
        <h1 className="font-display text-4xl font-semibold leading-tight">Clientes</h1>
        <p className="text-soft">Quem criou conta no app.</p>
      </div>
      <input aria-label="Buscar cliente" placeholder="Buscar por nome, e-mail ou WhatsApp" value={busca} onChange={(e) => setBusca(e.target.value)} className="input" />
      {!clientes && <p className="text-soft">Carregando…</p>}
      {clientes && visiveis.length === 0 && <p className="text-soft">{clientes.length ? "Ninguém encontrado." : "Nenhum cliente cadastrado ainda."}</p>}
      {visiveis.map((c) => {
        const sessoes = [...c.sessoes].sort((a, b) => `${b.dia} ${b.hora}`.localeCompare(`${a.dia} ${a.hora}`));
        const validas = sessoes.filter((s) => s.status === "marcada");
        const recebido = soma(sessoes.filter((s) => s.pago));
        const pendente = soma(validas.filter((s) => !s.pago));
        const whats = linkWhats(c.whatsapp);
        const ver = aberto === c.id;
        return (
          <section key={c.id} className="card flex flex-col gap-3 p-5">
            <div>
              <h2 className="font-display text-2xl font-semibold">{c.nome || c.email}</h2>
              <p className="break-all text-sm text-soft">{c.email}{c.whatsapp ? ` · ${c.whatsapp}` : ""}</p>
              <p className="text-sm">{validas.length} {validas.length === 1 ? "sessão" : "sessões"} · pago {brl(recebido)} · a receber {brl(pendente)}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {whats && <a href={whats} target="_blank" rel="noreferrer" className="btn btn-soft !min-h-11">WhatsApp</a>}
              <button type="button" onClick={() => setAberto(ver ? "" : c.id)} aria-expanded={ver} className="btn btn-soft !min-h-11">{ver ? "Fechar histórico" : "Histórico"}</button>
            </div>
            {ver && (sessoes.length === 0 ? <p className="text-soft">Nenhuma sessão ainda.</p> : sessoes.map((s) => (
              <div key={s.id} className="flex flex-wrap justify-between gap-2 border-t border-lav pt-2 text-sm">
                <span className="font-bold">{porExtenso(s.dia)}{s.dia.slice(0, 4) !== hoje.slice(0, 4) ? ` de ${s.dia.slice(0, 4)}` : ""} · {s.hora}</span>
                <span className="text-soft">{s.status === "cancelada" ? "Cancelada" : s.dia < hoje ? "Realizada" : "Marcada"} · {s.pago ? "paga" : "não paga"}</span>
              </div>
            )))}
          </section>
        );
      })}
    </>
  );
}
