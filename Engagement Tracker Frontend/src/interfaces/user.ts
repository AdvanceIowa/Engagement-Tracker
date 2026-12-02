export type UserRole = "ADMIN" | "STAFF";

export type UserRecord = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  createdAt: string;
  deletedAt: string | null;
};

export type User = UserRecord | null;
