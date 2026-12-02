import axios from "axios";
import api from "../axios/api";
import { serverCookieHeaders } from "./cookies";
import type { FacultyRecord } from "@/interfaces/faculty";
import type { FacultyData } from "@/lib/dto/faculty.dto";

export const getAllFaculty = async (): Promise<FacultyRecord[]> => {
  const headers = await serverCookieHeaders();
  const { data } = await api.get("/faculty", { headers });
  return data;
};

export const getFacultyMember = async (id: string): Promise<FacultyRecord | null> => {
  try {
    const headers = await serverCookieHeaders();
    const { data } = await api.get(`/faculty/${id}`, { headers });
    return data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) {
      return null;
    }
    throw error;
  }
};

export const addFaculty = async (data: FacultyData): Promise<{ message: string }> => {
  const { data: res } = await api.post("/faculty", data);
  return res;
};

export const updateFaculty = async (
  id: string,
  data: FacultyData,
): Promise<{ message: string }> => {
  const { data: res } = await api.patch(`/faculty/${id}`, data);
  return res;
};

export const deactivateFaculty = async (id: string): Promise<{ message: string }> => {
  const { data } = await api.delete(`/faculty/${id}`);
  return data;
};

export const restoreFaculty = async (id: string): Promise<{ message: string }> => {
  const { data } = await api.put(`/faculty/restore/${id}`);
  return data;
};
