"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { porExtenso, brl } from "../../lib/agenda";
import { useConfig } from "../../lib/config";
import { supabase } from "../../lib/supabase";

// Confirmação da reserva. O pagamento on-line (Mercado Pago) entra na Fase 3.
export default function Pagamento() {
  const router = useRouter();
  const [escolha, setEscolha] = useState(null);
  const config = useConfig();
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const dia = q.get("dia") || "";
    const hora = q.get("hora") || "";
    if (/^\d{4}-\d{2}-\d{2}$/.test(dia) && /^\d{2}:\d{2}$/.test(hora) && !isNaN(Date.parse(dia))) setEscolha({ dia, hora });
  }, []);

  async function reservar() {
    setErro("");
    setEnviando(true);
    const db = supabase();
    const { data: { user } } = await db.auth.getUser();
    if (!user) return router.push("/login");
    const { data: perfil } = await db.from("perfis").select("nome").eq("id", user.id).single();
    const { error } = await db.from("sessoes").insert({ cliente_id: user.id, cliente_nome: perfil?.nome || "", ...escolha });
    if (error) {
      setEnviando(false);
      return setErro(error.code === "23505" ? "Esse horário acabou de ser ocupado. Escolha outro." : "Não foi possível reservar. Tente outro horário.");
    }
    router.push("/sessoes");
  }

  return (
    <main>
      <div className="mx-auto flex max-w-xl flex-col gap-6 px-5 pb-12 pt-4">
        <h1 className="font-display text-3xl font-semibold">Confirmar sessão</h1>

        <div className="flex flex-col gap-1 rounded-2xl bg-lav p-4">
          <div className="font-bold">Terapia Holística e Integrativa</div>
          <div className="text-ink/90">{escolha ? `${porExtenso(escolha.dia)} · ${escolha.hora} · online` : "Escolha o dia e o horário em Agendar"}</div>
          <div className="mt-2 flex justify-between font-bold"><span>Total</span><span>{config ? brl(config.valor) : "…"}</span></div>
        </div>

        <p className="rounded-xl bg-sand px-4 py-3 text-sm text-sand-ink">
          O pagamento on-line chega em breve. Por enquanto, a Cris combina o pagamento diretamente com você.
        </p>

        {erro && <p role="alert" className="font-semibold text-[#9b1c1c]">{erro}</p>}

        <div className="flex flex-col gap-2">
          <button type="button" onClick={reservar} disabled={!escolha || enviando} className="btn btn-primary disabled:opacity-50">
            {enviando ? "Reservando…" : "Reservar horário"}
          </button>
          <Link href="/agendar" className="btn btn-soft">Escolher outro horário</Link>
        </div>
      </div>
    </main>
  );
}
