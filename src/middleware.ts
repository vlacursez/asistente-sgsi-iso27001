import { NextRequest, NextResponse } from "next/server";

// Acceso libre por defecto: quien tenga el enlace puede entrar.
// Para activar una clave compartida más adelante, defina APP_USER y APP_PASSWORD.
export function middleware(req: NextRequest) {
  const user = process.env.APP_USER;
  const pass = process.env.APP_PASSWORD;
  if (!user || !pass) return NextResponse.next();
  const h = req.headers.get("authorization");
  if (h?.startsWith("Basic ")) {
    const [u, ...p] = atob(h.slice(6)).split(":");
    if (u === user && p.join(":") === pass) return NextResponse.next();
  }
  return new NextResponse("Autenticación requerida", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="SGSI", charset="UTF-8"' },
  });
}

export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"] };
