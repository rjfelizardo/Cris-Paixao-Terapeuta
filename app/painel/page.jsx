import Saudacao from "../../components/Saudacao";
import Agenda from "../../components/Agenda";

export const metadata = { title: "Painel | Cris Paixão" };

export default function Painel() {
  return (
    <>
      <h1 className="font-display text-4xl font-semibold leading-tight"><Saudacao /></h1>
      <Agenda />
    </>
  );
}
