// Provisório até a agenda vir do banco (Fase 2): próximos 5 dias úteis, a partir de janeiro/2027.
const INICIO = "2027-01-04";
const fmt = (d, opcoes) => new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC", ...opcoes }).format(d);

export function proximosDias(agora = new Date()) {
  const hoje = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Bahia" }).format(agora);
  const d = new Date(`${hoje}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  const inicio = new Date(`${INICIO}T12:00:00Z`);
  if (d < inicio) d.setTime(inicio.getTime());
  const dias = [];
  while (dias.length < 5) {
    if (d.getUTCDay() % 6 !== 0) dias.push(d.toISOString().slice(0, 10));
    d.setUTCDate(d.getUTCDate() + 1);
  }
  return dias;
}

const data = (iso) => new Date(`${iso}T12:00:00Z`);
export const semana = (iso) => fmt(data(iso), { weekday: "short" }).replace(".", "");
export const numero = (iso) => iso.slice(8);
export const porExtenso = (iso) => {
  const t = fmt(data(iso), { weekday: "long", day: "numeric", month: "long" }).replace("-feira", "");
  return t.charAt(0).toUpperCase() + t.slice(1);
};

export const HORAS = ["08:00", "09:30", "11:00", "14:00", "15:30", "17:00"]; // sessões de 1h30
export const hojeBahia = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Bahia" }).format(new Date());
