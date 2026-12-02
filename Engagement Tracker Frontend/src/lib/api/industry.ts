import axios from "axios";
import api from "../axios/api";
import { serverCookieHeaders } from "./cookies";
import type { IndustryRecord } from "@/interfaces/industry";
import type { IndustryData } from "@/lib/dto/industry.dto";

export const getAllIndustries = async (): Promise<IndustryRecord[]> => {
  const headers = await serverCookieHeaders();
  const { data } = await api.get("/industries", { headers });
  return data;
};

export type IndustryFilter = {
  search?: string;
  isActive?: boolean;
};

export const filterIndustries = async (filters: IndustryFilter): Promise<IndustryRecord[]> => {
  const headers = await serverCookieHeaders();
  const { data } = await api.get("/filters/industries", {
    headers,
    params: filters,
  });
  return data;
};

export const getIndustry = async (id: string): Promise<IndustryRecord | null> => {
  try {
    const headers = await serverCookieHeaders();
    const { data } = await api.get(`/industries/${id}`, { headers });
    return data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) {
      return null;
    }
    throw error;
  }
};

export const addIndustry = async (data: IndustryData): Promise<{ message: string }> => {
  const { data: res } = await api.post("/industries", data);
  return res;
};

export const updateIndustry = async (
  id: string,
  data: IndustryData,
): Promise<{ message: string }> => {
  const { data: res } = await api.patch(`/industries/${id}`, data);
  return res;
};

export const deactivateIndustry = async (id: string): Promise<{ message: string }> => {
  const { data } = await api.delete(`/industries/${id}`);
  return data;
};

export const restoreIndustry = async (id: string): Promise<{ message: string }> => {
  const { data } = await api.put(`/industries/recover/${id}`);
  return data;
};
