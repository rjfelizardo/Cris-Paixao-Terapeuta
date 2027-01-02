"use client";

import { useEffect, useState } from "react";
import { hojeBahia, porExtenso } from "../lib/agenda";
import { useConfig } from "../lib/config";
import { supabase } from "../lib/supabase";

function Linha({ s, comData, aoRemover, aoLink }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-lav py-3.5">
      <div className="w-16 flex-none text-lg font-bold">{s.hora}</div>
      <div className="min-w-44 flex-1">
        <div className="font-bold">{s.cliente}</div>
        <div className="text-sm text-soft">{comData ? porExtenso(s.dia) : "Terapia Holística e Integrativa · online"}</div>
      </div>
      {s.pago
        ? <span className="rounded-full bg-mint px-3 py-0.5 text-sm font-bold text-mint-ink">Pago</span>
        : <span className="rounded-full bg-sand px-3 py-0.5 text-sm font-bold text-sand-ink">Aguardando pagamento</span>}
      {aoLink && <button type="button" onClick={aoLink} className="min-h-11 px-2 font-bold text-plum">{s.link ? "Trocar link" : "Adicionar link"}</button>}
      {aoRemover && <button type="button" onClick={aoRemover} className="min-h-11 px-2 font-bold text-plum">Desmarcar</button>}
    </div>
  );
}

export default function Agenda() {
  const config = useConfig();
  const [hoje, setHoje] = useState(""); // calculado no aparelho, não no build
  const [todas, setTodas] = useState([]);
  const [aberto, setAberto] = useState(false);
  const [erro, setErro] = useState("");
  const [falha, setFalha] = useState("");

  async function carregar() {
    const { data, error } = await supabase().from("sessoes")
      .select("id, dia, hora, pago, link, cliente_nome, perfis(nome, email)")
      .eq("status", "marcada").gte("dia", hojeBahia()).order("dia").order("hora");
    if (error) return setFalha("Não foi possível carregar a agenda. Atualize a página.");
    setFalha("");
    setTodas(data.map((s) => ({ ...s, cliente: s.cliente_nome || s.perfis?.nome || s.perfis?.email || "Cliente" })));
  }

  useEffect(() => {
    setHoje(hojeBahia());
    carregar();
  }, []);

  const deHoje = todas.filter((s) => s.dia === hoje);
  const proximas = todas.filter((s) => s.dia > hoje);
  const remover = (s) => async () => {
    if (!window.confirm(`Desmarcar ${s.cliente}?`)) return;
    const { error } = await supabase().from("sessoes").update({ status: "cancelada" }).eq("id", s.id);
    if (error) return setFalha("Não foi possível desmarcar. Tente de novo.");
    carregar();
  };

  const editarLink = (s) => async () => {
    const texto = window.prompt(`Cole o link do Google Meet da sessão de ${s.cliente} (deixe vazio para remover):`, s.link);
    if (texto === null) return;
    let link = texto.trim();
    if (link && !link.startsWith("http")) link = `https://${link}`;
    if (link && !link.startsWith("https://meet.google.com/")) return setFalha("O link precisa ser do Google Meet (meet.google.com/...).");
    const { error } = await supabase().from("sessoes").update({ link }).eq("id", s.id);
    if (error) return setFalha("Não foi possível salvar o link. Tente de novo.");
    carregar();
  };

  async function marcar(e) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const nome = String(f.get("cliente")).trim();
    if (!nome) return setErro("Escreva o nome do cliente.");
    const { error } = await supabase().from("sessoes").insert({ dia: String(f.get("dia")), hora: String(f.get("hora")), cliente_nome: nome, pago: f.get("pago") === "on" });
    if (error) return setErro(error.code === "23505" ? "Esse dia e horário já estão ocupados." : "Não foi possível salvar. Tente de novo.");
    setErro("");
    setAberto(false);
    carregar();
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
                {(config?.horas || []).map((h) => <option key={h}>{h}</option>)}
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

      {falha && <p role="alert" className="font-semibold text-[#9b1c1c]">{falha}</p>}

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
        {deHoje.map((s) => <Linha key={s.id} s={s} aoRemover={remover(s)} aoLink={editarLink(s)} />)}
      </section>

      <section className="card flex flex-col gap-2 p-6">
        <h2 className="font-display text-2xl font-semibold">Próximas sessões</h2>
        {proximas.length === 0 && <p className="border-t border-lav pt-3.5 text-soft">Nenhuma sessão marcada.</p>}
        {proximas.map((s) => <Linha key={s.id} s={s} comData aoRemover={remover(s)} aoLink={editarLink(s)} />)}
      </section>
    </>
  );
}
