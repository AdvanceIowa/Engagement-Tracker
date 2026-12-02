import { BrandPanel } from "@/components/auth/BrandPanel";
import { plexMono, plexSans } from "@/lib/fonts";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      className={`${plexSans.variable} ${plexMono.variable} flex min-h-screen w-full flex-col bg-milestone-surface [font-family:var(--font-plex-sans)] md:flex-row`}
    >
      {/*
        THESIS: staff sign-in earns its screen by showing the record, not a locked door —
        the map/grid/marker field the tracker actually produces, not a generic auth card.
        OWN-WORLD: deep-purple field + antique gold on a mile-section survey grid, ledger-rule
        inputs (underline, not boxed), IBM Plex Sans/Mono, gold-on-purple CTA.
        STORY: an Advance Iowa staffer recognizes the fiscal-year categories, signs in fast.
        FIRST VIEWPORT: 44/56 split on medium+ screens — purple map panel (wordmark,
        Iowa/grid art, category legend) left, ledger-style form right; small devices show
        only the form.
        FORM: judgment call — brand-pinned surface, concept-seed tournament skipped as
        mismatched to a scoped, already-constrained internal tool; direction fixed directly.
        FINISH: unreviewed and undocumented is unfinished; this build ends with the finish
        review, the verdict, and DESIGN.md.
      */}
      <div className="hidden md:block md:w-[44%] md:shrink-0">
        <BrandPanel />
      </div>
      <div className="flex flex-1 items-center justify-center px-6 py-12 sm:px-12 lg:px-16">
        <div className="w-full max-w-[400px]">{children}</div>
      </div>
    </div>
  );
}
