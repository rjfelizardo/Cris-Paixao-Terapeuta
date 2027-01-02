import Link from "next/link";
import { SERVICO } from "../components/Servicos";
import Valor from "../components/Valor";
import Orcamento from "../components/Orcamento";
import { SOBRE, REGISTRO, PLANOS, DEPOIMENTOS } from "../lib/conteudo";

const PASSOS = [
  ["Escolha o dia e o horário", "Veja os horários livres da agenda e reserve o seu."],
  ["Pague com Pix ou cartão", "A confirmação é imediata e o contrato é assinado na mesma tela."],
  ["Receba o link da sessão", "O link do Google Meet chega por e-mail e WhatsApp, com lembretes antes do horário."],
];

export default function Home() {
  return (
    <main>

      <section className="hero-fundo">
        <div className="mx-auto grid max-w-5xl items-center gap-8 px-6 pb-12 pt-10 md:min-h-[28rem] md:grid-cols-2 md:py-20">
          <div className="flex flex-col gap-5 text-center md:col-start-2 md:text-left">
            <div className="flex items-center justify-center gap-3 md:justify-start">
              <img src="/logo-cp.png" alt="" className="h-12 w-auto" />
              <span className="eyebrow">Espaço Terapêutico</span>
            </div>
            <h1 className="font-display text-[2.4rem] font-semibold leading-[1.1] md:text-5xl">
              Quem olha para dentro <em className="text-plum">desperta</em>
            </h1>
            <p className="font-semibold text-ink/85">
              Um espaço de escuta e presença para você se reencontrar, com atendimento online e horário marcado em poucos minutos.
            </p>
            <div className="flex flex-col gap-2 md:flex-row md:flex-wrap">
              <Link href="/agendar" className="btn btn-primary whitespace-nowrap">Agendar minha sessão</Link>
              <a href="#servicos" className="btn btn-primary whitespace-nowrap">Conhecer o atendimento</a>
            </div>
          </div>
        </div>
      </section>

      <section id="servicos" className="mx-auto max-w-5xl px-6 py-12">
        <h2 className="font-display text-3xl font-semibold">O atendimento</h2>
        <p className="mt-1 text-soft">Um atendimento especializado, feito para o seu momento.</p>
        <article className="card mt-6 flex flex-col gap-4 p-6 md:flex-row md:items-center md:justify-between md:p-8">
          <div className="flex flex-col gap-2 md:max-w-xl">
            <h3 className="font-display text-2xl font-semibold text-plum">{SERVICO.nome}</h3>
            <p className="text-soft">{SERVICO.desc}</p>
            <p className="text-soft">{SERVICO.duracao} · online</p>
          </div>
          <div className="flex flex-col gap-3 md:items-end">
            <span className="font-display text-3xl font-semibold"><Valor /></span>
            <Link href="/agendar" className="btn btn-primary whitespace-nowrap">Agendar minha sessão</Link>
          </div>
        </article>
      </section>

      {PLANOS.length > 0 && (
        <section className="mx-auto max-w-5xl px-6 pb-12">
          <h2 className="font-display text-3xl font-semibold">Planos e pacotes</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {PLANOS.map((p) => (
              <article key={p.nome} className="card flex flex-col gap-2 p-6">
                <h3 className="font-display text-2xl font-semibold text-plum">{p.nome}</h3>
                <p className="text-soft">{p.desc}</p>
                <span className="font-display text-3xl font-semibold">{p.valor}</span>
              </article>
            ))}
          </div>
        </section>
      )}

      <section className="bg-lav">
        <div className="mx-auto grid max-w-5xl items-center gap-6 px-6 py-12 md:grid-cols-2">
          <div className="aspect-[4/5] overflow-hidden rounded-2xl md:max-h-[34rem]">
            <img src="/cris-sobre.jpg" alt="Cristiane Paixão sorrindo em seu espaço de atendimento" className="h-full w-full object-cover" style={{ objectPosition: "center 25%" }} />
          </div>
          <div className="flex flex-col gap-4">
            <h2 className="font-display text-3xl font-semibold">Quem sou eu</h2>
            <p className="text-ink/90">{SOBRE}</p>
            <p className="font-display text-2xl italic text-plum">Escuta, acolhimento, presença, transformação.</p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-12">
        <h2 className="font-display text-3xl font-semibold">Como funciona</h2>
        <ol className="mt-6 grid gap-6 md:grid-cols-3">
          {PASSOS.map(([t, d], i) => (
            <li key={t} className="flex items-start gap-4">
              <span className="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-plum font-bold text-white">{i + 1}</span>
              <div>
                <div className="font-bold">{t}</div>
                <div className="text-soft">{d}</div>
              </div>
            </li>
          ))}
        </ol>
        <Link href="/agendar" className="btn btn-primary mt-8 md:max-w-xs">Agendar minha sessão</Link>
      </section>

      {DEPOIMENTOS.length > 0 && (
        <section className="mx-auto max-w-5xl px-6 pb-12">
          <h2 className="font-display text-3xl font-semibold">Depoimentos</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {DEPOIMENTOS.map((d) => (
              <figure key={d.nome + d.texto} className="card flex flex-col gap-3 p-6">
                <blockquote className="text-ink/90">{d.texto}</blockquote>
                <figcaption className="font-bold text-plum">{d.nome}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      <section id="orcamento" className="bg-lav">
        <div className="mx-auto max-w-xl px-6 py-12">
          <h2 className="font-display text-3xl font-semibold">Peça um orçamento</h2>
          <p className="mb-6 mt-1 text-soft">Escreva sua dúvida e continue a conversa pelo WhatsApp.</p>
          <Orcamento />
        </div>
      </section>

      <footer className="bg-ink px-6 py-8 text-[#f3ebf9]">
        <div className="mx-auto flex max-w-5xl flex-col items-center gap-5 text-center md:flex-row md:justify-between md:text-left">
          <img src="/logo.png" alt="Cris Paixão Espaço Terapêutico" className="h-24 w-auto rounded-2xl bg-cream px-4 py-2 md:h-28" />
          <div className="flex flex-col items-center gap-1 md:items-start">
            <p className="font-display text-2xl">Trate-se com elegância.</p>
            <p className="text-sm text-[#cdbbdd]">© Cris Paixão Espaço Terapêutico{REGISTRO && ` · ${REGISTRO}`}</p>
          </div>
          <div className="flex gap-3">
            <a href="https://instagram.com/crispaixaoterapeuta" className="flex min-h-11 items-center rounded-full border border-[#bfa8d6] px-5 font-semibold">Instagram</a>
            <a href="https://wa.me/5571988731566?text=Ol%C3%A1%2C%20Cris!%20Vim%20pelo%20site." target="_blank" rel="noopener" className="flex min-h-11 items-center rounded-full border border-[#bfa8d6] px-5 font-semibold">WhatsApp</a>
          </div>
        </div>
      </footer>
    </main>
  );
}
