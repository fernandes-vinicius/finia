import type { NextConfig } from "next";

const nextConfig: NextConfig = {
	cacheComponents: true,
	// Libera o dev server para outros aparelhos da rede local (ex.: testar no celular).
	allowedDevOrigins: ["192.168.*.*", "10.*.*.*"],
	partialPrefetching: true,
	turbopack: {
		rules: {
			"*.css": {
				loaders: ["@tailwindcss/turbopack"],
				as: "*.css",
			},
		},
	},
};

export default nextConfig;
