import { MilestoneMark } from "@/components/auth/MilestoneMark";
import type { UserRecord } from "@/interfaces/user";
import { NavItem } from "./NavItem";
import {
  AuditIcon,
  BuildingIcon,
  CalendarIcon,
  ContactIcon,
  FlagIcon,
  GraduationCapIcon,
  GridIcon,
  LifeBuoyIcon,
  ReportIcon,
  TagIcon,
  UsersIcon,
} from "./icons";

export function Sidebar({
  user,
  onNavigate,
}: {
  user: UserRecord;
  onNavigate?: () => void;
}) {
  return (
    <div className="flex h-full flex-col bg-milestone-purple">
      <div className="flex items-center gap-2.5 border-b border-white/10 px-6 py-6">
        <MilestoneMark className="h-6 w-6 text-milestone-gold" />
        <div className="flex flex-col leading-none">
          <span className="text-[15px] font-semibold tracking-tight text-white">
            Milestone
          </span>
          <span className="[font-family:var(--font-plex-mono)] mt-1 text-[9.5px] font-medium uppercase tracking-[0.16em] text-white/45">
            Advance Iowa
          </span>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        <NavItem href="/" icon={<GridIcon className="h-[18px] w-[18px]" />} onNavigate={onNavigate}>
          Dashboard
        </NavItem>
        <NavItem
          href="/engagements"
          icon={<CalendarIcon className="h-[18px] w-[18px]" />}
          onNavigate={onNavigate}
        >
          Engagements
        </NavItem>
        <NavItem
          href="/reports"
          icon={<ReportIcon className="h-[18px] w-[18px]" />}
          onNavigate={onNavigate}
        >
          Get report
        </NavItem>
        <NavItem
          href="/organizations"
          icon={<BuildingIcon className="h-[18px] w-[18px]" />}
          onNavigate={onNavigate}
        >
          Organizations
        </NavItem>
        <NavItem
          href="/contacts"
          icon={<ContactIcon className="h-[18px] w-[18px]" />}
          onNavigate={onNavigate}
        >
          Contacts
        </NavItem>
        <NavItem
          href="/programs"
          icon={<FlagIcon className="h-[18px] w-[18px]" />}
          onNavigate={onNavigate}
        >
          Programs
        </NavItem>
        <NavItem
          href="/categories"
          icon={<TagIcon className="h-[18px] w-[18px]" />}
          onNavigate={onNavigate}
        >
          Categories
        </NavItem>
        <NavItem
          href="/industries"
          icon={<BuildingIcon className="h-[18px] w-[18px]" />}
          onNavigate={onNavigate}
        >
          Industries
        </NavItem>
        <NavItem
          href="/faculty"
          icon={<GraduationCapIcon className="h-[18px] w-[18px]" />}
          onNavigate={onNavigate}
        >
          Faculty
        </NavItem>
        <NavItem
          href="/counseling"
          icon={<LifeBuoyIcon className="h-[18px] w-[18px]" />}
          onNavigate={onNavigate}
        >
          Counseling
        </NavItem>
        {user.role === "ADMIN" ? (
          <>
            <NavItem
              href="/users"
              icon={<UsersIcon className="h-[18px] w-[18px]" />}
              onNavigate={onNavigate}
            >
              Users
            </NavItem>
            <NavItem
              href="/audit-log"
              icon={<AuditIcon className="h-[18px] w-[18px]" />}
              onNavigate={onNavigate}
            >
              Audit log
            </NavItem>
          </>
        ) : null}
      </nav>

      <div className="border-t border-white/10 px-6 py-5">
        <p className="[font-family:var(--font-plex-mono)] text-[9.5px] uppercase tracking-[0.16em] text-white/35">
          Fiscal-year engagement tracker
        </p>
      </div>
    </div>
  );
}
