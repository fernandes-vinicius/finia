import { redirect } from "next/navigation";

// Sem landing por enquanto: a home leva ao dashboard (a fase 3 manda quem não logou para /entrar).
export default function HomePage() {
	redirect("/dashboard");
}
