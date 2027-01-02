import { createBrowserClient } from "@supabase/ssr";

// Endereço e chave pública do projeto da Cris (podem ficar no código: quem protege os dados são as regras do banco).
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://snnfwpmbirtsloukqcmz.supabase.co";
export const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || "sb_publishable_fnq6_jijkD-poRORfkgrLQ_UNqY9Og_";

export const supabase = () => createBrowserClient(SUPABASE_URL, SUPABASE_KEY);
