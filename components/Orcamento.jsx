"use client";

// Pedido de orçamento: monta a mensagem e abre o WhatsApp da Cris (nada é gravado no site).
export default function Orcamento() {
  function enviar(e) {
    e.preventDefault();
    const dados = new FormData(e.currentTarget);
    const texto = `Olá, Cris! Vim pelo site e quero um orçamento.\nNome: ${String(dados.get("nome")).trim()}\n${String(dados.get("mensagem")).trim()}`;
    window.open(`https://wa.me/5571988731566?text=${encodeURIComponent(texto)}`, "_blank", "noopener");
  }

  return (
    <form onSubmit={enviar} className="card flex flex-col gap-4 p-6 md:p-8">
      <div className="flex flex-col gap-1">
        <label htmlFor="orc-nome" className="text-sm text-ink/90">Seu nome</label>
        <input id="orc-nome" name="nome" autoComplete="name" className="input" required />
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="orc-msg" className="text-sm text-ink/90">Como posso te ajudar?</label>
        <textarea id="orc-msg" name="mensagem" rows={4} className="input py-3" required />
      </div>
      <button type="submit" className="btn btn-primary">Enviar pelo WhatsApp</button>
    </form>
  );
}
