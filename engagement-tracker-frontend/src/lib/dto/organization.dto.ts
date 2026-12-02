import type { OrganizationType } from "@/interfaces/organization";

export interface OrganizationData {
  name: string;
  type?: OrganizationType;
  website?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  county?: string;
  notes?: string;
}
