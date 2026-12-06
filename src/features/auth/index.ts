// Barrel client-safe. `lib/auth.ts` e services (server-only) são importados pelo caminho direto.
export { AuthShell } from "~/features/auth/components/auth-shell";
export { ForgotPasswordForm } from "~/features/auth/components/forgot-password-form";
export { ResetPasswordForm } from "~/features/auth/components/reset-password-form";
export { SignInForm } from "~/features/auth/components/sign-in-form";
export { SignUpForm } from "~/features/auth/components/sign-up-form";
export { UserMenu } from "~/features/auth/components/user-menu";
export { safeRedirect } from "~/features/auth/utils/safe-redirect";
