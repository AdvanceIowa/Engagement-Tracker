import axios from "axios";
import api from "../axios/api";
import { serverCookieHeaders } from "./cookies";
import type { ProgramRecord } from "@/interfaces/program";
import type { ProgramData } from "@/lib/dto/program.dto";

export const getAllPrograms = async (): Promise<ProgramRecord[]> => {
  const headers = await serverCookieHeaders();
  const { data } = await api.get("/programs", { headers });
  return data;
};

export type ProgramFilter = {
  search?: string;
  isActive?: boolean;
};

export const filterPrograms = async (filters: ProgramFilter): Promise<ProgramRecord[]> => {
  const headers = await serverCookieHeaders();
  const { data } = await api.get("/filters/programs", {
    headers,
    params: filters,
  });
  return data;
};

export const getProgram = async (id: string): Promise<ProgramRecord | null> => {
  try {
    const headers = await serverCookieHeaders();
    const { data } = await api.get(`/programs/${id}`, { headers });
    return data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) {
      return null;
    }
    throw error;
  }
};

export const addProgram = async (data: ProgramData): Promise<{ message: string }> => {
  const { data: res } = await api.post("/programs", data);
  return res;
};

export const updateProgram = async (
  id: string,
  data: ProgramData,
): Promise<{ message: string }> => {
  const { data: res } = await api.patch(`/programs/${id}`, data);
  return res;
};

export const deactivateProgram = async (id: string): Promise<{ message: string }> => {
  const { data } = await api.delete(`/programs/${id}`);
  return data;
};

export const recoverProgram = async (id: string): Promise<{ message: string }> => {
  const { data } = await api.put(`/programs/recover/${id}`);
  return data;
};
