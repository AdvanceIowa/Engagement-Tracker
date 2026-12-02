import type { EngagementStatus } from "@/interfaces/engagement";

export interface EngagementData {
  programIds: string[];
  categoryId: string;
  status: EngagementStatus;
  date: string;
  notes?: string;
  venueAddress?: string;
  venueCity?: string;
  venueState?: string;
  venueZipCode?: string;
  venueCounty?: string;
  organizationId: string;
  contactIds?: string[];
  facultyIds?: string[];
}

export interface SpeakingDetailsData {
  engagementId: string;
  presentationName: string;
  isVirtual?: boolean;
  studentParticipants?: number;
  nonStudentParticipants?: number;
}

export interface OrganizationalDetailsData {
  engagementId: string;
}

export interface BusinessAssistanceDetailsData {
  engagementId: string;
  fullTimeEmployeeCount: number;
  partTimeEmployeeCount: number;
}
