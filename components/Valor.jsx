"use client";

import { useConfig } from "../lib/config";
import { brl } from "../lib/agenda";

export default function Valor() {
  const config = useConfig();
  return <>{config ? brl(config.valor) : "…"}</>;
}
