import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { SUPABASE_URL, SUPABASE_KEY } from "./lib/supabase";

// Exige sessão real (Supabase Auth) nas telas internas; /painel só para quem é adm no banco.
export async function middleware(request) {
  let resposta = NextResponse.next({ request });
  const supabase = createServerClient(SUPABASE_URL, SUPABASE_KEY, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (lista) => {
        lista.forEach(({ name, value }) => request.cookies.set(name, value));
        resposta = NextResponse.next({ request });
        lista.forEach(({ name, value, options }) => resposta.cookies.set(name, value, options));
      },
    },
  });

  const { data: { user } } = await supabase.auth.getUser();
  const adm = user ? (await supabase.rpc("sou_adm")).data === true : false;
  const { pathname, search } = request.nextUrl;

  // cris_sessao e cris_papel servem só para o menu saber o que mostrar
  function entregar(r) {
    if (r !== resposta) resposta.cookies.getAll().forEach((c) => r.cookies.set(c));
    const opcoes = { path: "/", sameSite: "lax", maxAge: 60 * 60 * 24 * 30 };
    if (user) r.cookies.set("cris_sessao", "1", opcoes);
    else r.cookies.delete("cris_sessao");
    if (adm) r.cookies.set("cris_papel", "adm", opcoes);
    else r.cookies.delete("cris_papel");
    return r;
  }
  const ir = (destino) => entregar(NextResponse.redirect(destino));

  if (pathname.startsWith("/login")) {
    return user ? ir(new URL(adm ? "/painel" : "/sessoes", request.url)) : entregar(resposta);
  }
  if (!user) {
    const url = new URL("/login", request.url);
    url.searchParams.set("next", pathname + search);
    return ir(url);
  }
  if (pathname.startsWith("/painel") && !adm) return ir(new URL("/sessoes", request.url));
  return entregar(resposta);
}

export const config = {
  matcher: ["/agendar/:path*", "/pagamento/:path*", "/sessoes/:path*", "/painel/:path*", "/perfil/:path*", "/login"],
};
