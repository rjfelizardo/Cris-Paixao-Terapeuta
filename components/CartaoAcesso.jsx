import Link from "next/link";

export default function CartaoAcesso({ titulo, texto, children }) {
  return (
    <main className="flex min-h-screen flex-col items-center bg-gradient-to-b from-lav to-cream px-5 py-8">
      <Link href="/" aria-label="Voltar ao início">
        <img src="/logo.png" alt="Cris Paixão Espaço Terapêutico" className="h-14 w-auto" />
      </Link>
      <div className="card mt-8 flex w-full max-w-md flex-col gap-5 p-6 md:p-8">
        <div className="flex flex-col gap-1 text-center">
          <h1 className="font-display text-3xl font-semibold">{titulo}</h1>
          <p className="text-soft">{texto}</p>
        </div>
        {children}
      </div>
      <Link href="/login" className="mt-6 flex min-h-11 items-center font-bold text-plum">Voltar para o login</Link>
    </main>
  );
}
