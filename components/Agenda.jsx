"use client";

import { useEffect, useState } from "react";
import { HORAS, hojeBahia, porExtenso, proximosDias } from "../lib/agenda";

// Provisório: o que for marcado aqui fica só neste aparelho. Na Fase 2 vai para o banco.
const CHAVE = "cris_marcadas";
const quando = (s) => `${s.dia} ${s.hora}`;

function Linha({ s, comData, aoRemover }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-lav py-3.5">
      <div className="w-16 flex-none text-lg font-bold">{s.hora}</div>
      <div className="min-w-44 flex-1">
        <div className="font-bold">{s.cliente}{s.exemplo && <span className="ml-2 text-xs font-normal text-soft">exemplo</span>}</div>
        <div className="text-sm text-soft">{comData ? porExtenso(s.dia) : "Terapia Holística e Integrativa · online"}</div>
      </div>
      {s.pago
        ? <span className="rounded-full bg-mint px-3 py-0.5 text-sm font-bold text-mint-ink">Pago</span>
        : <span className="rounded-full bg-sand px-3 py-0.5 text-sm font-bold text-sand-ink">Aguardando pagamento</span>}
      {aoRemover && <button type="button" onClick={aoRemover} className="min-h-11 px-2 font-bold text-plum">Desmarcar</button>}
    </div>
  );
}

export default function Agenda() {
  const [hoje, setHoje] = useState(""); // calculado no aparelho, não no build
  const [exemplos, setExemplos] = useState([]);
  const [marcadas, setMarcadas] = useState([]);
  const [aberto, setAberto] = useState(false);
  const [erro, setErro] = useState("");

  useEffect(() => {
    setHoje(hojeBahia());
    const d = proximosDias();
    setExemplos([
      { dia: d[0], hora: "09:30", cliente: "Cliente A", pago: true, exemplo: true },
      { dia: d[1], hora: "14:00", cliente: "Cliente B", pago: true, exemplo: true },
      { dia: d[2], hora: "11:00", cliente: "Cliente C", pago: false, exemplo: true },
    ]);
    try {
      const salvas = JSON.parse(localStorage.getItem(CHAVE) || "[]");
      if (Array.isArray(salvas)) setMarcadas(salvas);
    } catch {}
  }, []);

  function guardar(lista) {
    setMarcadas(lista);
    try {
      localStorage.setItem(CHAVE, JSON.stringify(lista));
    } catch {}
  }

  const todas = [...exemplos, ...marcadas].sort((a, b) => quando(a).localeCompare(quando(b)));
  const deHoje = todas.filter((s) => s.dia === hoje);
  const proximas = todas.filter((s) => s.dia > hoje);
  const remover = (s) => (s.exemplo ? undefined : () => window.confirm(`Desmarcar ${s.cliente}?`) && guardar(marcadas.filter((m) => m !== s)));

  function marcar(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const nova = { dia: String(f.get("dia")), hora: String(f.get("hora")), cliente: String(f.get("cliente")).trim(), pago: f.get("pago") === "on" };
    if (!nova.cliente) return setErro("Escreva o nome do cliente.");
    if (todas.some((s) => quando(s) === quando(nova))) return setErro("Esse dia e horário já estão ocupados.");
    guardar([...marcadas, nova]);
    setErro("");
    setAberto(false);
  }

  const numeros = [["Sessões hoje", deHoje.length], ["Próximas sessões", proximas.length], ["Aguardando pagamento", todas.filter((s) => s.dia >= hoje && !s.pago).length]];

  return (
    <>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => { setAberto(!aberto); setErro(""); }} aria-expanded={aberto} className="btn btn-primary !min-h-12">Marcar para cliente</button>
      </div>

      {aberto && (
        <form onSubmit={marcar} className="card flex flex-col gap-4 p-6">
          <h2 className="font-display text-2xl font-semibold">Marcar para cliente</h2>
          <div className="flex flex-col gap-1">
            <label htmlFor="m-cliente" className="text-sm font-semibold">Nome do cliente</label>
            <input id="m-cliente" name="cliente" className="input" required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex min-w-0 flex-col gap-1">
              <label htmlFor="m-dia" className="text-sm font-semibold">Dia</label>
              <input id="m-dia" name="dia" type="date" min={hoje} className="input min-w-0" required />
            </div>
            <div className="flex min-w-0 flex-col gap-1">
              <label htmlFor="m-hora" className="text-sm font-semibold">Horário</label>
              <select id="m-hora" name="hora" className="input">
                {HORAS.map((h) => <option key={h}>{h}</option>)}
              </select>
            </div>
          </div>
          <label className="flex min-h-11 items-center gap-3">
            <input name="pago" type="checkbox" className="h-6 w-6 accent-plum" /> Já está pago
          </label>
          {erro && <p role="alert" className="font-semibold text-[#9b1c1c]">{erro}</p>}
          <button type="submit" className="btn btn-primary">Salvar sessão</button>
        </form>
      )}

      <p className="rounded-xl bg-sand px-4 py-3 text-sm text-sand-ink">
        Por enquanto, o que você marcar fica salvo só neste aparelho e o cliente não recebe aviso.
      </p>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(160px,1fr))] gap-4">
        {numeros.map(([l, v]) => (
          <div key={l} className="card p-4">
            <div className="text-sm text-soft">{l}</div>
            <div className="font-display text-4xl font-semibold text-plum">{v}</div>
          </div>
        ))}
      </div>

      <section className="card flex flex-col gap-2 p-6">
        <h2 className="font-display text-2xl font-semibold">Atendimentos de hoje</h2>
        {hoje && <p className="text-soft">{porExtenso(hoje)}</p>}
        {deHoje.length === 0 && <p className="border-t border-lav pt-3.5 text-soft">Nenhum atendimento hoje.</p>}
        {deHoje.map((s) => <Linha key={quando(s)} s={s} aoRemover={remover(s)} />)}
      </section>

      <section className="card flex flex-col gap-2 p-6">
        <h2 className="font-display text-2xl font-semibold">Próximas sessões</h2>
        {proximas.length === 0 && <p className="border-t border-lav pt-3.5 text-soft">Nenhuma sessão marcada.</p>}
        {proximas.map((s) => <Linha key={quando(s)} s={s} comData aoRemover={remover(s)} />)}
      </section>
    </>
  );
}
