export type OrganizationType =
  | "ESOP"
  | "FAMILY_OWNED"
  | "PRIVATELY_OWNED"
  | "OTHER";

export type OrganizationRecord = {
  id: string;
  name: string;
  type: OrganizationType | null;
  website: string | null;
  phone: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  zipCode: string | null;
  county: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
};
