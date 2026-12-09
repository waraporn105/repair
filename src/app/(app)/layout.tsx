import { getCurrentProfile } from "@/lib/auth/current-user";
import { AppSidebar } from "@/components/app-sidebar";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const profile = await getCurrentProfile();

  return (
    <div className="app-shell">
      <AppSidebar profile={profile} />
      <main className="app-main">{children}</main>
    </div>
  );
}
