import axios from "axios";
import { cache } from "react";
import api from "../axios/api";
import { serverCookieHeaders } from "./cookies";
import type { User, UserRecord, UserRole } from "@/interfaces/user";
import type { AddUserData } from "@/lib/dto/user.dto";

export const getMeFresh = async (): Promise<User> => {
  try {
    const headers = await serverCookieHeaders();
    if (typeof window === "undefined" && Object.keys(headers).length === 0) {
      return null;
    }

    const { data } = await api.get("/users/me", { headers });

    return data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const status = error.response?.status;

      if (status === 401 || status === 403 || status === 404) {
        return null;
      }

      if (!error.response) {
        return null;
      }
    }

    throw error;
  }
};

export const getMe = cache(getMeFresh);

export const getAllUsers = async (): Promise<UserRecord[]> => {
  const headers = await serverCookieHeaders();
  const { data } = await api.get("/users", { headers });
  return data;
};

export type UserFilter = {
  role?: UserRole;
  isActive?: boolean;
  search?: string;
};

export const filterUsers = async (filters: UserFilter): Promise<UserRecord[]> => {
  const headers = await serverCookieHeaders();
  const { data } = await api.get("/filters/users", { headers, params: filters });
  return data;
};

export const addUser = async (data: AddUserData): Promise<{ message: string }> => {
  const { data: res } = await api.post("/users", data);
  return res;
};

export const updateUser = async (
  id: string,
  data: AddUserData,
): Promise<{ message: string }> => {
  const { data: res } = await api.patch(`/users/${id}`, data);
  return res;
};

export const deactivateUser = async (id: string): Promise<{ message: string }> => {
  const { data } = await api.delete(`/users/${id}`);
  return data;
};

export const recoverUser = async (id: string): Promise<{ message: string }> => {
  const { data } = await api.patch(`/users/recover/${id}`);
  return data;
};

export const updateMyProfile = async (data: {
  firstName?: string;
  lastName?: string;
}): Promise<{ message: string; firstName: string; lastName: string }> => {
  const { data: res } = await api.patch("/users/me", data);
  return res;
};
