import type { UserRole } from "@/interfaces/user";

export interface AddUserData {
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
}
