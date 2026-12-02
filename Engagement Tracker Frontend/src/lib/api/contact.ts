import axios from "axios";
import api from "../axios/api";
import { serverCookieHeaders } from "./cookies";
import type { ContactRecord } from "@/interfaces/contact";
import type { ContactData } from "@/lib/dto/contact.dto";

export const getAllContacts = async (): Promise<ContactRecord[]> => {
  const headers = await serverCookieHeaders();
  const { data } = await api.get("/contacts", { headers });
  return data;
};

export type ContactFilter = {
  organizationId?: string;
  isActive?: boolean;
  search?: string;
};

export const filterContacts = async (filters: ContactFilter): Promise<ContactRecord[]> => {
  const headers = await serverCookieHeaders();
  const { data } = await api.get("/filters/contacts", { headers, params: filters });
  return data;
};

export const getContact = async (id: string): Promise<ContactRecord | null> => {
  try {
    const headers = await serverCookieHeaders();
    const { data } = await api.get(`/contacts/${id}`, { headers });
    return data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) {
      return null;
    }
    throw error;
  }
};

export const addContact = async (data: ContactData): Promise<{ message: string }> => {
  const { data: res } = await api.post("/contacts", data);
  return res;
};

export const updateContact = async (
  id: string,
  data: ContactData,
): Promise<{ message: string }> => {
  const { data: res } = await api.patch(`/contacts/${id}`, data);
  return res;
};

export const deactivateContact = async (id: string): Promise<{ message: string }> => {
  const { data } = await api.delete(`/contacts/${id}`);
  return data;
};

export const recoverContact = async (id: string): Promise<{ message: string }> => {
  const { data } = await api.patch(`/contacts/${id}/recover`);
  return data;
};
