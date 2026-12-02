import axios from "axios";
import api from "../axios/api";
import { serverCookieHeaders } from "./cookies";
import type { AuditLogRecord } from "@/interfaces/audit";

export const getAllAuditLogs = async (): Promise<AuditLogRecord[]> => {
  const headers = await serverCookieHeaders();
  const { data } = await api.get("/audits", { headers });
  return data;
};

export type AuditLogFilter = {
  actorId?: string;
};

export const filterAuditLogs = async (filters: AuditLogFilter): Promise<AuditLogRecord[]> => {
  const headers = await serverCookieHeaders();
  const { data } = await api.get("/filters/audits", { headers, params: filters });
  return data;
};

export const getAuditLog = async (id: string): Promise<AuditLogRecord | null> => {
  try {
    const headers = await serverCookieHeaders();
    const { data } = await api.get(`/audits/${id}`, { headers });
    return data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) {
      return null;
    }
    throw error;
  }
};
