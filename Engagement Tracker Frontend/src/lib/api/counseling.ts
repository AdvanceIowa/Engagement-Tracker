import axios from "axios";
import api from "../axios/api";
import { serverCookieHeaders } from "./cookies";
import type { CounselingRecord } from "@/interfaces/counseling";
import type { CounselingData } from "@/lib/dto/counseling.dto";

export const getAllCounselings = async (): Promise<CounselingRecord[]> => {
  const headers = await serverCookieHeaders();
  const { data } = await api.get("/counselings", { headers });
  return data;
};

export const getCounseling = async (id: string): Promise<CounselingRecord | null> => {
  try {
    const headers = await serverCookieHeaders();
    const { data } = await api.get(`/counselings/${id}`, { headers });
    return data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) {
      return null;
    }
    throw error;
  }
};

export const addCounseling = async (data: CounselingData): Promise<{ message: string }> => {
  const { data: res } = await api.post("/counselings", data);
  return res;
};

export const updateCounseling = async (
  id: string,
  data: CounselingData,
): Promise<{ message: string }> => {
  const { data: res } = await api.patch(`/counselings/${id}`, data);
  return res;
};

export const deactivateCounseling = async (id: string): Promise<{ message: string }> => {
  const { data } = await api.delete(`/counselings/${id}`);
  return data;
};

export const recoverCounseling = async (id: string): Promise<{ message: string }> => {
  const { data } = await api.put(`/counselings/recover/${id}`);
  return data;
};
