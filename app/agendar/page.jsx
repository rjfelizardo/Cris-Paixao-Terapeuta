"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { proximosDias, semana, numero, porExtenso, brl } from "../../lib/agenda";
import { lerConfig } from "../../lib/config";
import { SERVICO } from "../../components/Servicos";
import { supabase } from "../../lib/supabase";


function Opcao({ on, onClick, children, disabled = false, className = "" }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      disabled={disabled}
      onClick={onClick}
      className={`rounded-2xl border font-bold transition ${on ? "border-plum bg-plum text-white" : "border-lav-line bg-white text-ink hover:bg-lav"} ${className}`}
    >
      {children}
    </button>
  );
}

export default function Agendar() {
  const [dias, setDias] = useState([]); // calculado no aparelho, não no build
  const [dia, setDia] = useState(0);
  const [hora, setHora] = useState("");
  const [ocupados, setOcupados] = useState(null);
  const [config, setConfig] = useState(null);
  const [falha, setFalha] = useState(false);
  useEffect(() => {
    lerConfig()
      .then(async (c) => {
        const d = proximosDias(c);
        setConfig(c);
        setDias(d);
        if (!d.length) return;
        const { data, error } = await supabase().rpc("horarios_ocupados", { a_partir: d[0] });
        if (error) return setFalha(true);
        setOcupados(new Set(data.map((o) => `${o.dia} ${o.hora}`)));
      })
      .catch(() => setFalha(true));
  }, []);
  const valor = config ? brl(config.valor) : "…";

  const router = useRouter();
  const [remarcar, setRemarcar] = useState("");
  const [erroRemarcar, setErroRemarcar] = useState("");
  useEffect(() => setRemarcar(new URLSearchParams(window.location.search).get("remarcar") || ""), []);

  async function confirmarRemarcacao() {
    setErroRemarcar("");
    const { error } = await supabase().rpc("remarcar_sessao", { a_id: remarcar, a_dia: dias[dia], a_hora: escolhida });
    if (error) return setErroRemarcar("Não foi possível remarcar para esse horário. A mudança precisa de 24h de antecedência.");
    router.push("/sessoes");
  }
  const ocupado = (h) => !ocupados || ocupados.has(`${dias[dia]} ${h}`);
  const escolhida = hora && !ocupado(hora) ? hora : "";

  return (
    <main>
      <div className="mx-auto flex max-w-xl flex-col gap-6 px-5 pb-12 pt-4">
        <h1 className="font-display text-3xl font-semibold">{remarcar ? "Remarcar sessão" : "Agendar sessão"}</h1>

        <section className="flex items-center justify-between gap-3 rounded-2xl bg-lav p-4">
          <span>
            <span className="block font-bold">{SERVICO.nome}</span>
            <span className="text-sm text-soft">{SERVICO.duracao} · online</span>
          </span>
          <span className="font-bold">{valor}</span>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="eyebrow">1. Dia</h2>
          <div className="grid grid-cols-5 gap-2">
            {dias.map((iso, i) => (
              <Opcao key={iso} on={dia === i} onClick={() => { setDia(i); setHora(""); }} className="flex min-h-16 flex-col items-center justify-center">
                <span className="text-xs font-normal uppercase tracking-wider">{semana(iso)}</span>
                <span className="text-xl">{numero(iso)}</span>
              </Opcao>
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="eyebrow">2. Horário</h2>
          <div className="grid grid-cols-3 gap-2">
            {(config?.horas || []).map((h) => (
              <Opcao key={h} on={escolhida === h} onClick={() => setHora(h)} disabled={ocupado(h)} className="min-h-12 disabled:cursor-not-allowed disabled:line-through disabled:opacity-40">{h}</Opcao>
            ))}
          </div>
          <p className="text-sm text-soft">Horários de Brasília. Horários riscados já estão ocupados.</p>
          {falha && <p role="alert" className="font-semibold text-[#9b1c1c]">Não foi possível carregar a agenda. Atualize a página.</p>}
          {config && !dias.length && <p className="text-soft">Não há datas disponíveis no momento.</p>}
        </section>

        <div className="card flex flex-col gap-3 p-4">
          <div className="flex items-baseline justify-between">
            <span className="text-soft">{escolhida ? `${porExtenso(dias[dia])} · ${escolhida}` : "Escolha um horário"}</span>
            <span className="font-bold">{valor}</span>
          </div>
          {erroRemarcar && <p role="alert" className="font-semibold text-[#9b1c1c]">{erroRemarcar}</p>}
          {escolhida && remarcar
            ? <button type="button" onClick={confirmarRemarcacao} className="btn btn-primary">Confirmar novo horário</button>
            : escolhida
            ? <Link href={`/pagamento?dia=${dias[dia]}&hora=${escolhida}`} className="btn btn-primary">Continuar</Link>
            : <button type="button" disabled className="btn btn-primary opacity-50">Continuar</button>}
        </div>
      </div>
    </main>
  );
}
