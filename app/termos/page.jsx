import Documento from "../../components/Documento";

export const metadata = { title: "Termos de uso | Cris Paixão" };

const SECOES = [
  [
    "O serviço",
    [
      "Este app serve para agendar e acompanhar sessões de Terapia Holística e Integrativa, online, com duração de 1h30, no Espaço Terapêutico Cris Paixão.",
      "A terapia holística é um cuidado complementar. Ela não substitui diagnóstico, tratamento ou acompanhamento médico, psicológico ou psiquiátrico. Em caso de emergência, procure o SAMU (192) ou o CVV (188)."
    ]
  ],
  [
    "Sua conta",
    [
      "Informe dados verdadeiros e mantenha sua senha em segredo. O cadastro é destinado a maiores de 18 anos."
    ]
  ],
  [
    "Agendamento e pagamento",
    [
      "O valor da sessão é o mostrado no momento da reserva. Por enquanto, o pagamento é combinado diretamente com a Cris. O link da sessão aparece em Minhas sessões."
    ]
  ],
  [
    "Remarcação e cancelamento",
    [
      "Você pode remarcar, ou cancelar uma sessão ainda não paga, pelo app com pelo menos 24 horas de antecedência. Nos demais casos, fale com a Cris."
    ]
  ],
  [
    "Contato",
    [
      "Dúvidas e pedidos: crispaixaoterapeuta@gmail.com ou WhatsApp (71) 98873-1566."
    ]
  ]
];

export default function Pagina() {
  return <Documento titulo="Termos de uso" secoes={SECOES} />;
}
