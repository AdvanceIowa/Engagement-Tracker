import api from "../axios/api";
import { serverCookieHeaders } from "./cookies";
import type { AttachmentRecord } from "@/interfaces/attachment";

export const getAttachments = async (engagementId: string): Promise<AttachmentRecord[]> => {
  const headers = await serverCookieHeaders();
  const { data } = await api.get(`/engagements/${engagementId}/attachments`, { headers });
  return data;
};

export const uploadAttachment = async (
  engagementId: string,
  file: File,
): Promise<{ message: string; id: string }> => {
  const formData = new FormData();
  formData.append("file", file);
  const { data } = await api.post(`/engagements/${engagementId}/attachments`, formData);
  return data;
};

export const deleteAttachment = async (
  engagementId: string,
  attachmentId: string,
): Promise<{ message: string }> => {
  const { data } = await api.delete(`/engagements/${engagementId}/attachments/${attachmentId}`);
  return data;
};
