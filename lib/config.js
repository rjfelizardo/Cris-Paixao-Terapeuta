"use client";

import { useEffect, useState } from "react";
import { supabase } from "./supabase";
import { hojeBahia } from "./agenda";

// Dias, horários, folgas e valor definidos pela Cris.
export async function lerConfig() {
  const db = supabase();
  const [c, f] = await Promise.all([
    db.from("config").select("valor, dias, horas").single(),
    db.from("folgas").select("dia").gte("dia", hojeBahia()).order("dia"),
  ]);
  if (c.error || f.error) throw new Error("config");
  return { valor: Number(c.data.valor), dias: c.data.dias, horas: [...c.data.horas].sort(), folgas: f.data.map((x) => x.dia) };
}

export function useConfig() {
  const [config, setConfig] = useState(null);
  useEffect(() => {
    lerConfig().then(setConfig).catch(() => {});
  }, []);
  return config;
}
