import type { ProgramRecord } from "./program";
import type { CategoryRecord } from "./category";
import type { FacultyRecord } from "./faculty";

export type EngagementStatus = "PLANNED" | "COMPLETED" | "CANCELLED";

export type SpeakingDetailsRecord = {
  id: string;
  engagementId: string;
  presentationName: string;
  isVirtual: boolean | null;
  studentParticipants: number | null;
  nonStudentParticipants: number | null;
};

export type OrganizationalDetailsRecord = {
  id: string;
  engagementId: string;
};

export type BusinessAssistanceDetailsRecord = {
  id: string;
  engagementId: string;
  fullTimeEmployeeCount: number;
  partTimeEmployeeCount: number;
};

export type EngagementFiles = {
  id: string;
  engagementId: string;
  originalFileName: string;
  url: string;
  publicId: string;
  uploadedAt: string;
}

export type EngagementRecord = {
  id: string;
  programs: ProgramRecord[];
  categoryId: string;
  category: CategoryRecord;
  status: EngagementStatus;
  date: string;
  notes: string | null;
  venueAddress: string | null;
  venueCity: string | null;
  venueState: string | null;
  venueZipCode: string | null;
  venueCounty: string | null;
  organizationId: string | null;
  organization: { id: string; name: string } | null;
  contacts: { id: string; firstName: string; lastName: string }[];
  faculty: FacultyRecord[];
  createdById: string;
  createdBy: { id: string; firstName: string; lastName: string };
  speaking: SpeakingDetailsRecord | null;
  organizational: OrganizationalDetailsRecord | null;
  business: BusinessAssistanceDetailsRecord | null;
  attachment: EngagementFiles[];
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
};
