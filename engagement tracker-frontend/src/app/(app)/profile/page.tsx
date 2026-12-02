import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getMe } from "@/lib/api/user";
import { ProfileForm } from "@/components/profile/ProfileForm";
import { ChangePasswordForm } from "@/components/profile/ChangePasswordForm";

export const metadata: Metadata = {
  title: "My profile · Milestone",
  description: "Update your name and password.",
};

export default async function ProfilePage() {
  const user = await getMe();
  if (!user) redirect("/login");

  return (
    <div className="max-w-xl">
      <h1 className="text-2xl font-semibold tracking-tight text-milestone-ink">My profile</h1>
      <p className="mt-2 text-[14.5px] leading-relaxed text-milestone-ink-muted">
        Update your own name and password.
      </p>

      <section className="mt-8" aria-labelledby="profile-details">
        <h2 id="profile-details" className="[font-family:var(--font-plex-mono)] text-[10.5px] font-medium uppercase tracking-[0.14em] text-milestone-ink-muted">Details</h2>
        <div className="mt-4"><ProfileForm user={user} /></div>
      </section>

      <section className="mt-12 border-t border-milestone-line pt-8" aria-labelledby="profile-password">
        <h2 id="profile-password" className="[font-family:var(--font-plex-mono)] text-[10.5px] font-medium uppercase tracking-[0.14em] text-milestone-ink-muted">Password</h2>
        <div className="mt-4"><ChangePasswordForm /></div>
      </section>
    </div>
  );
}
