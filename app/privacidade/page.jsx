import Documento from "../../components/Documento";

export const metadata = { title: "Política de privacidade | Cris Paixão" };

const SECOES = [
  [
    "Quais dados guardamos",
    [
      "Nome, e-mail, WhatsApp e o histórico das sessões (data, horário, situação, valor e link). A senha é armazenada de forma protegida e não pode ser lida por nós.",
      "A foto de perfil e as preferências de aviso ficam somente no seu aparelho. O app não guarda anotações sobre o conteúdo das sessões."
    ]
  ],
  [
    "Para que usamos",
    [
      "Para criar sua conta, organizar a agenda, registrar pagamentos e falar com você sobre as sessões. Não vendemos seus dados nem os usamos para publicidade de terceiros."
    ]
  ],
  [
    "Quem processa os dados",
    [
      "Usamos o Supabase (banco de dados e login, em servidores em São Paulo), a Vercel (hospedagem do app) e o Google Meet (chamada de vídeo). Cada um segue as próprias políticas.",
      "O app usa apenas cookies necessários para manter você conectado."
    ]
  ],
  [
    "Seus direitos",
    [
      "Pela Lei Geral de Proteção de Dados (LGPD), você pode pedir acesso, correção ou exclusão dos seus dados. Alguns registros podem ser mantidos quando a lei exigir."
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
  return <Documento titulo="Política de privacidade" secoes={SECOES} />;
}
