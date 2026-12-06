import { getSessionCookie } from "better-auth/cookies";
import { type NextRequest, NextResponse } from "next/server";

/** Páginas de acesso: quem já entrou vai direto para o dashboard. */
const AUTH_PAGES = [
	"/entrar",
	"/criar-conta",
	"/esqueci-a-senha",
	"/redefinir-senha",
];

/**
 * Checagem otimista (só o cookie, sem banco). A validação de verdade fica no
 * DAL (`getCurrentUser`) de cada página.
 */
export function proxy(request: NextRequest) {
	const { pathname, search } = request.nextUrl;
	const hasSession = Boolean(getSessionCookie(request));
	const isAuthPage = AUTH_PAGES.some(
		(page) => pathname === page || pathname.startsWith(`${page}/`),
	);

	if (isAuthPage) {
		// Redefinir senha continua acessível com sessão (link do e-mail).
		if (hasSession && pathname !== "/redefinir-senha") {
			return NextResponse.redirect(new URL("/dashboard", request.url));
		}
		return NextResponse.next();
	}

	if (!hasSession) {
		const url = new URL("/entrar", request.url);
		if (pathname !== "/")
			url.searchParams.set("voltar", `${pathname}${search}`);
		return NextResponse.redirect(url);
	}
	return NextResponse.next();
}

export const config = {
	// Fora: API de auth, arquivos estáticos, imagens e ícones.
	matcher: [
		"/((?!api/auth|_next/static|_next/image|illustrations|favicon.ico|.*\\.(?:png|jpg|jpeg|svg|webp|ico|txt|xml)$).*)",
	],
};
