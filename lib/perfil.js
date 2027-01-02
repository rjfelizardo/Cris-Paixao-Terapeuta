// Nome de reserva quando o cadastro não tem nome.
export function nomeDoEmail(email) {
  const base = String(email || "").split("@")[0].replace(/[._-]+/g, " ").trim().split(" ")[0] || "";
  return base.charAt(0).toUpperCase() + base.slice(1);
}
