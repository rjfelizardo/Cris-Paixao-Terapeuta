"use client";

import { useEffect, useState } from "react";
import { brl, hojeBahia, porExtenso } from "../lib/agenda";
import { lerConfig } from "../lib/config";
import { supabase } from "../lib/supabase";
import { SERVICO } from "./Servicos";

const SEMANA = [[1, "Seg"], [2, "Ter"], [3, "Qua"], [4, "Qui"], [5, "Sex"], [6, "Sáb"], [0, "Dom"]];
const minutos = (h) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3));

export default function Horarios() {
  const [valor, setValor] = useState("");
  const [dias, setDias] = useState([]);
  const [horas, setHoras] = useState([]);
  const [folgas, setFolgas] = useState([]);
  const [novaHora, setNovaHora] = useState("");
  const [novaFolga, setNovaFolga] = useState("");
  const [pronto, setPronto] = useState(false);
  const [aviso, setAviso] = useState("");
  const [erro, setErro] = useState("");

  async function carregar() {
    try {
      const c = await lerConfig();
      setValor(String(c.valor).replace(".", ","));
      setDias(c.dias);
      setHoras(c.horas);
      setFolgas(c.folgas);
      setPronto(true);
    } catch {
      setErro("Não foi possível carregar. Atualize a página.");
    }
  }

  useEffect(() => { carregar(); }, []);

  function mudou() {
    setAviso("");
    setErro("");
  }

  function adicionarHora() {
    mudou();
    if (!novaHora) return;
    if (horas.some((h) => Math.abs(minutos(h) - minutos(novaHora)) < 90)) return setErro("Esse horário se sobrepõe a outro. Cada sessão dura 1h30.");
    setHoras([...horas, novaHora].sort());
    setNovaHora("");
  }

  async function salvar() {
    mudou();
    const numero = Number(valor.replace(/\./g, "").replace(",", "."));
    if (!(numero > 0 && numero < 1000000)) return setErro("Escreva um valor válido, como 300,00.");
    if (!dias.length || !horas.length) return setErro("Escolha pelo menos um dia e um horário.");
    const { data, error } = await supabase().from("config").update({ valor: numero, dias, horas }).eq("id", true).select();
    if (error || !data.length) return setErro("Não foi possível salvar. Tente de novo.");
    setAviso(`Salvo. Sessão a ${brl(numero)}.`);
  }

  async function bloquear() {
    mudou();
    if (!novaFolga) return;
    const { error } = await supabase().from("folgas").insert({ dia: novaFolga });
    if (error && error.code !== "23505") return setErro("Não foi possível bloquear o dia.");
    setNovaFolga("");
    const { count } = await supabase().from("sessoes").select("id", { count: "exact", head: true }).eq("dia", novaFolga).eq("status", "marcada");
    const { data } = await supabase().from("folgas").select("dia").gte("dia", hojeBahia()).order("dia");
    if (data) setFolgas(data.map((x) => x.dia));
    if (count) setAviso("Dia bloqueado. Atenção: já há sessão marcada nesse dia, que continua na Agenda.");
  }

  async function liberar(dia) {
    mudou();
    const { error } = await supabase().from("folgas").delete().eq("dia", dia);
    if (error) return setErro("Não foi possível liberar o dia.");
    setFolgas(folgas.filter((d) => d !== dia));
  }

  const mensagens = (
    <>
      {erro && <p role="alert" className="font-semibold text-[#9b1c1c]">{erro}</p>}
      {aviso && <p role="status" className="rounded-xl bg-mint px-4 py-3 text-sm text-mint-ink">{aviso}</p>}
    </>
  );

  return (
    <>
      <h1 className="font-display text-4xl font-semibold leading-tight">Horários e serviços</h1>
      {!pronto ? (erro ? mensagens : <p className="text-soft">Carregando…</p>) : (
        <>
          <section className="card flex flex-col gap-3 p-6">
            <h2 className="font-display text-2xl font-semibold">Atendimento</h2>
            <p className="text-soft">{SERVICO.nome} · {SERVICO.duracao} · online</p>
            <div className="flex max-w-xs flex-col gap-1">
              <label htmlFor="valor" className="text-sm font-semibold">Valor da sessão (R$)</label>
              <input id="valor" inputMode="decimal" value={valor} onChange={(e) => { setValor(e.target.value); mudou(); }} className="input" />
            </div>
            <p className="text-sm text-soft">O novo valor vale para as próximas reservas.</p>
          </section>

          <section className="card flex flex-col gap-4 p-6">
            <h2 className="font-display text-2xl font-semibold">Dias de atendimento</h2>
            <div className="flex flex-wrap gap-2">
              {SEMANA.map(([n, nome]) => (
                <button key={n} type="button" aria-pressed={dias.includes(n)}
                  onClick={() => { setDias(dias.includes(n) ? dias.filter((d) => d !== n) : [...dias, n]); mudou(); }}
                  className={`min-h-12 min-w-14 rounded-2xl border font-bold ${dias.includes(n) ? "border-plum bg-plum text-white" : "border-lav-line bg-white text-ink"}`}>
                  {nome}
                </button>
              ))}
            </div>
            <h2 className="font-display text-2xl font-semibold">Horários</h2>
            <div className="flex flex-wrap gap-2">
              {horas.map((h) => (
                <button key={h} type="button" onClick={() => { setHoras(horas.filter((x) => x !== h)); mudou(); }} aria-label={`Remover ${h}`}
                  className="min-h-12 rounded-2xl border border-lav-line bg-lav px-4 font-bold">{h} ✕</button>
              ))}
            </div>
            <div className="flex items-end gap-2">
              <div className="flex min-w-0 flex-col gap-1">
                <label htmlFor="hora" className="text-sm font-semibold">Novo horário</label>
                <input id="hora" type="time" value={novaHora} onChange={(e) => setNovaHora(e.target.value)} className="input min-w-0" />
              </div>
              <button type="button" onClick={adicionarHora} className="btn btn-soft">Adicionar</button>
            </div>
          </section>

          {mensagens}
          <button type="button" onClick={salvar} className="btn btn-primary self-start">Salvar alterações</button>

          <section className="card flex flex-col gap-3 p-6">
            <h2 className="font-display text-2xl font-semibold">Folgas</h2>
            <p className="text-sm text-soft">Dias bloqueados não aparecem para os clientes. Vale na hora, sem precisar salvar.</p>
            <div className="flex items-end gap-2">
              <div className="flex min-w-0 flex-col gap-1">
                <label htmlFor="folga" className="text-sm font-semibold">Dia</label>
                <input id="folga" type="date" min={hojeBahia()} value={novaFolga} onChange={(e) => setNovaFolga(e.target.value)} className="input min-w-0" />
              </div>
              <button type="button" onClick={bloquear} className="btn btn-soft">Bloquear</button>
            </div>
            {folgas.length === 0 && <p className="text-soft">Nenhum dia bloqueado.</p>}
            {folgas.map((d) => (
              <div key={d} className="flex items-center justify-between border-t border-lav pt-2">
                <span className="font-bold">{porExtenso(d)}</span>
                <button type="button" onClick={() => liberar(d)} className="min-h-11 px-2 font-bold text-plum">Liberar</button>
              </div>
            ))}
          </section>
        </>
      )}
    </>
  );
}
