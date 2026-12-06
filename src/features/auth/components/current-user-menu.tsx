import { UserMenu } from "~/features/auth/components/user-menu";
import { getCurrentUser } from "~/features/auth/services/session-service";

/** Server Component: lê a sessão e monta o menu da conta. Use dentro de <Suspense>. */
export async function CurrentUserMenu({
	variant,
}: {
	variant?: "chip" | "greeting";
}) {
	const user = await getCurrentUser();
	return <UserMenu user={user} variant={variant} />;
}
