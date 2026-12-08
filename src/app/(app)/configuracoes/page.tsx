import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getCurrentUser } from "~/features/auth/services/session-service";
import {
	AlertsForm,
	AppearanceSettings,
	ChangePasswordForm,
	PreferencesForm,
	ProfileForm,
	SessionsList,
	SettingsSection,
	SettingsSkeleton,
	SettingsTabs,
} from "~/features/settings";
import {
	getUserPreferences,
	listActiveSessions,
} from "~/features/settings/services/settings-service";
import { HashIcon, TagsIcon } from "~/shared/components/icons";
import { PageHeader } from "~/shared/components/page-header";
import { Button } from "~/shared/components/ui/button";

export const metadata: Metadata = { title: "Configurações" };

export default function SettingsPage() {
	return (
		<main className="container-app flex flex-col gap-6 py-2 md:py-6">
			<PageHeader
				title="Configurações"
				description="Seu perfil, preferências, alertas e segurança."
			/>
			<Suspense fallback={<SettingsSkeleton />}>
				<SettingsContent />
			</Suspense>
		</main>
	);
}

async function SettingsContent() {
	const user = await getCurrentUser();
	const [preferences, sessions] = await Promise.all([
		getUserPreferences(user.id),
		listActiveSessions(),
	]);

	return (
		<SettingsTabs
			panels={{
				perfil: (
					<SettingsSection
						title="Perfil"
						description="Como você aparece no Finia."
					>
						<ProfileForm user={user} />
					</SettingsSection>
				),
				preferencias: (
					<>
						<SettingsSection
							title="Aparência"
							description="Fica salvo neste navegador."
						>
							<AppearanceSettings />
						</SettingsSection>
						<SettingsSection title="Datas e moeda">
							<PreferencesForm preferences={preferences} />
						</SettingsSection>
						<SettingsSection
							title="Categorias"
							description="Crie, renomeie ou exclua as categorias de despesas e receitas."
						>
							<Button
								variant="outline"
								size="lg"
								className="w-full sm:w-fit"
								nativeButton={false}
								render={<Link href="/categorias" />}
							>
								<TagsIcon />
								Gerenciar categorias
							</Button>
						</SettingsSection>
						<SettingsSection
							title="Tags"
							description="Renomeie ou exclua as tags das transações."
						>
							<Button
								variant="outline"
								size="lg"
								className="w-full sm:w-fit"
								nativeButton={false}
								render={<Link href="/tags" />}
							>
								<HashIcon />
								Gerenciar tags
							</Button>
						</SettingsSection>
					</>
				),
				alertas: (
					<SettingsSection
						title="Alertas e avisos"
						description="Escolha quando o Finia deve te avisar."
					>
						<AlertsForm preferences={preferences} />
					</SettingsSection>
				),
				seguranca: (
					<>
						<SettingsSection
							title="Senha"
							description="Troque sua senha quando quiser."
						>
							<ChangePasswordForm />
						</SettingsSection>
						<SettingsSection
							title="Aparelhos conectados"
							description="Onde sua conta está aberta agora."
						>
							<SessionsList sessions={sessions} />
						</SettingsSection>
					</>
				),
			}}
		/>
	);
}
