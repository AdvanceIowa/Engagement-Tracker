import { redirect } from "next/navigation";
import { AppShell } from "@/components/shell/AppShell";
import { getMe } from "@/lib/api/user";
import { plexMono, plexSans } from "@/lib/fonts";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await getMe();

  if (!user) {
    redirect("/login");
  }

  return (
    <div
      className={`${plexSans.variable} ${plexMono.variable} min-h-screen w-full [font-family:var(--font-plex-sans)]`}
    >
      <AppShell user={user}>{children}</AppShell>
    </div>
  );
}
