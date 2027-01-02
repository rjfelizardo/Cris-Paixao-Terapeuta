export default function manifest() {
  return {
    name: "Cris Paixão Espaço Terapêutico",
    short_name: "Cris Paixão",
    description: "Agende e acompanhe suas sessões.",
    start_url: "/",
    display: "standalone",
    background_color: "#faf7f2",
    theme_color: "#ffffff",
    lang: "pt-BR",
    icons: [
      { src: "/icone-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icone-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icone-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
