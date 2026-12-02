import api from "../axios/api";
import { serverCookieHeaders } from "./cookies";
import type { OrganizationRecord, OrganizationType } from "@/interfaces/organization";
import type { OrganizationData } from "@/lib/dto/organization.dto";

export const getAllOrganizations = async (): Promise<OrganizationRecord[]> => {
  const headers = await serverCookieHeaders();
  const { data } = await api.get("/organizations", { headers });
  return data;
};

export type OrganizationFilter = {
  type?: OrganizationType;
  state?: string;
  city?: string;
  county?: string;
  isActive?: boolean;
  search?: string;
};

export const filterOrganizations = async (
  filters: OrganizationFilter,
): Promise<OrganizationRecord[]> => {
  const headers = await serverCookieHeaders();
  const { data } = await api.get("/filters/organizations", { headers, params: filters });
  return data;
};

export const getOrganization = async (id: string): Promise<OrganizationRecord | null> => {
  const headers = await serverCookieHeaders();
  const { data } = await api.get(`/organizations/${id}`, { headers });
  return data;
};

export const addOrganization = async (
  data: OrganizationData,
): Promise<{ message: string }> => {
  const { data: res } = await api.post("/organizations", data);
  return res;
};

export const updateOrganization = async (
  id: string,
  data: OrganizationData,
): Promise<{ message: string }> => {
  const { data: res } = await api.patch(`/organizations/${id}`, data);
  return res;
};

export const deactivateOrganization = async (id: string): Promise<{ message: string }> => {
  const { data } = await api.delete(`/organizations/${id}`);
  return data;
};

export const restoreOrganization = async (id: string): Promise<{ message: string }> => {
  const { data } = await api.put(`/organizations/restore/${id}`);
  return data;
};
