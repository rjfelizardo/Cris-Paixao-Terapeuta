import Saudacao from "../../components/Saudacao";
import MinhasSessoes from "../../components/MinhasSessoes";

export const metadata = { title: "Minhas sessões | Cris Paixão" };

export default function Sessoes() {
  return (
    <main>
      <div className="mx-auto flex max-w-xl flex-col gap-6 px-5 pb-12 pt-4">
        <h1 className="font-display text-3xl font-semibold"><Saudacao prefixo="Olá" /></h1>
        <MinhasSessoes />
      </div>
    </main>
  );
}
