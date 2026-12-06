/** "Chrome no Linux", "Safari no iPhone"… a partir do user-agent. */
export function describeUserAgent(userAgent: string | null): string {
	if (!userAgent) return "Aparelho desconhecido";
	const ua = userAgent.toLowerCase();
	const browser = ua.includes("edg/")
		? "Edge"
		: ua.includes("firefox")
			? "Firefox"
			: ua.includes("chrome") || ua.includes("crios")
				? "Chrome"
				: ua.includes("safari")
					? "Safari"
					: ua.includes("curl")
						? "Terminal"
						: "Navegador";
	const system = ua.includes("iphone")
		? "iPhone"
		: ua.includes("ipad")
			? "iPad"
			: ua.includes("android")
				? "Android"
				: ua.includes("windows")
					? "Windows"
					: ua.includes("mac os")
						? "Mac"
						: ua.includes("linux")
							? "Linux"
							: null;
	return system ? `${browser} no ${system}` : browser;
}
