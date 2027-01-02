// Datas e horários da agenda, a partir de janeiro/2027.
const INICIO = "2027-01-04";
const fmt = (d, opcoes) => new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC", ...opcoes }).format(d);

// Próximos 5 dias de atendimento: só os dias da semana escolhidos pela Cris, pulando as folgas.
export function proximosDias({ dias = [1, 2, 3, 4, 5], folgas = [] } = {}, agora = new Date()) {
  const hoje = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Bahia" }).format(agora);
  const d = new Date(`${hoje}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  const inicio = new Date(`${INICIO}T12:00:00Z`);
  if (d < inicio) d.setTime(inicio.getTime());
  const lista = [];
  for (let i = 0; i < 400 && lista.length < 5; i++) {
    const iso = d.toISOString().slice(0, 10);
    if (dias.includes(d.getUTCDay()) && !folgas.includes(iso)) lista.push(iso);
    d.setUTCDate(d.getUTCDate() + 1);
  }
  return lista;
}

const data = (iso) => new Date(`${iso}T12:00:00Z`);
export const semana = (iso) => fmt(data(iso), { weekday: "short" }).replace(".", "");
export const numero = (iso) => iso.slice(8);
export const porExtenso = (iso) => {
  const t = fmt(data(iso), { weekday: "long", day: "numeric", month: "long" }).replace("-feira", "");
  return t.charAt(0).toUpperCase() + t.slice(1);
};

export const brl = (n) => Number(n).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
export const hojeBahia = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Bahia" }).format(new Date());
