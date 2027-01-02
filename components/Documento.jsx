import Link from "next/link";

export default function Documento({ titulo, secoes }) {
  return (
    <main>
      <div className="mx-auto flex max-w-2xl flex-col gap-5 px-5 pb-12 pt-6">
        <h1 className="font-display text-3xl font-semibold">{titulo}</h1>
        <p className="rounded-xl bg-sand px-4 py-3 text-sm text-sand-ink">Versão preliminar, em revisão. Cris Paixão Espaço Terapêutico.</p>
        {secoes.map(([t, paragrafos]) => (
          <section key={t} className="flex flex-col gap-2">
            <h2 className="font-display text-xl font-semibold">{t}</h2>
            {paragrafos.map((p) => <p key={p} className="text-ink/90">{p}</p>)}
          </section>
        ))}
        <Link href="/" className="btn btn-soft self-start">Voltar ao início</Link>
      </div>
    </main>
  );
}
