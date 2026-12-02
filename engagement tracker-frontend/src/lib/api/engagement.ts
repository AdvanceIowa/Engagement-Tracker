import axios from "axios";
import api from "../axios/api";
import { serverCookieHeaders } from "./cookies";
import type { EngagementRecord, EngagementStatus } from "@/interfaces/engagement";
import type {
  BusinessAssistanceDetailsData,
  EngagementData,
  OrganizationalDetailsData,
  SpeakingDetailsData,
} from "@/lib/dto/engagement.dto";

export const getAllEngagements = async (): Promise<EngagementRecord[]> => {
  const headers = await serverCookieHeaders();
  const { data } = await api.get("/engagements", { headers });
  return data;
};

export type EngagementFilter = {
  categoryId?: string;
  status?: EngagementStatus;
  search?: string;
};

export const filterEngagements = async (
  filters: EngagementFilter,
): Promise<EngagementRecord[]> => {
  const headers = await serverCookieHeaders();
  const { data } = await api.get("/filters/engagements", { headers, params: filters });
  return data;
};

export const getEngagement = async (id: string): Promise<EngagementRecord | null> => {
  try {
    const headers = await serverCookieHeaders();
    const { data } = await api.get(`/engagements/${id}`, { headers });
    return data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) {
      return null;
    }
    throw error;
  }
};

export const addEngagement = async (
  data: EngagementData,
): Promise<{ message: string; id: string }> => {
  const { data: res } = await api.post("/engagements", data);
  return res;
};

export const updateEngagement = async (
  id: string,
  data: EngagementData,
): Promise<{ message: string }> => {
  const { data: res } = await api.patch(`/engagements/${id}`, data);
  return res;
};

export const deactivateEngagement = async (id: string): Promise<{ message: string }> => {
  const { data } = await api.delete(`/engagements/delete/${id}`);
  return data;
};

export const recoverEngagement = async (id: string): Promise<{ message: string }> => {
  const { data } = await api.put(`/engagements/recover/${id}`);
  return data;
};

export const addSpeakingDetails = async (
  data: SpeakingDetailsData,
): Promise<{ message: string }> => {
  const { data: res } = await api.post("/speaking-details", data);
  return res;
};

export const updateSpeakingDetails = async (
  id: string,
  data: SpeakingDetailsData,
): Promise<{ message: string }> => {
  const { data: res } = await api.patch(`/speaking-details/${id}`, data);
  return res;
};

export const addOrganizationalDetails = async (
  data: OrganizationalDetailsData,
): Promise<{ message: string }> => {
  const { data: res } = await api.post("/organizational-details", data);
  return res;
};

export const addBusinessAssistanceDetails = async (
  data: BusinessAssistanceDetailsData,
): Promise<{ message: string }> => {
  const { data: res } = await api.post("/business-assistance-details", data);
  return res;
};

export const updateBusinessAssistanceDetails = async (
  id: string,
  data: BusinessAssistanceDetailsData,
): Promise<{ message: string }> => {
  const { data: res } = await api.patch(`/business-assistance-details/${id}`, data);
  return res;
};
