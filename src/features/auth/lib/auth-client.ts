import { createAuthClient } from "better-auth/react";

/** Client do Better Auth (usa a mesma origem da página: funciona no IP da rede também). */
export const authClient = createAuthClient();
