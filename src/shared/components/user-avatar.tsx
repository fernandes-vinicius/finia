import { Avatar, AvatarFallback } from "~/shared/components/ui/avatar";
import type { SessionUser } from "~/shared/types/session-user";

export function getInitials(name: string): string {
	const parts = name.trim().split(/\s+/);
	return `${parts[0]?.[0] ?? ""}${parts.length > 1 ? parts[parts.length - 1][0] : ""}`.toUpperCase();
}

export function UserAvatar({
	user,
	size,
}: {
	user: SessionUser;
	size?: "sm" | "default" | "lg";
}) {
	return (
		<Avatar size={size}>
			<AvatarFallback className="bg-muted font-medium text-foreground">
				{getInitials(user.name)}
			</AvatarFallback>
		</Avatar>
	);
}
