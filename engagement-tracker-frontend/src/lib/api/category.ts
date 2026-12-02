import axios from "axios";
import api from "../axios/api";
import { serverCookieHeaders } from "./cookies";
import type { CategoryRecord } from "@/interfaces/category";
import type { CategoryData } from "@/lib/dto/category.dto";

export const getAllCategories = async (): Promise<CategoryRecord[]> => {
  const headers = await serverCookieHeaders();
  const { data } = await api.get("/categories", { headers });
  return data;
};

export type CategoryFilter = {
  search?: string;
  isActive?: boolean;
};

export const filterCategories = async (filters: CategoryFilter): Promise<CategoryRecord[]> => {
  const headers = await serverCookieHeaders();
  const { data } = await api.get("/filters/categories", {
    headers,
    params: filters,
  });
  return data;
};

export const getCategory = async (id: string): Promise<CategoryRecord | null> => {
  try {
    const headers = await serverCookieHeaders();
    const { data } = await api.get(`/categories/${id}`, { headers });
    return data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) {
      return null;
    }
    throw error;
  }
};

export const addCategory = async (data: CategoryData): Promise<{ message: string; id: string }> => {
  const { data: res } = await api.post("/categories", data);
  return res;
};

export const updateCategory = async (
  id: string,
  data: CategoryData,
): Promise<{ message: string }> => {
  const { data: res } = await api.patch(`/categories/${id}`, data);
  return res;
};

export const deactivateCategory = async (id: string): Promise<{ message: string }> => {
  const { data } = await api.delete(`/categories/${id}`);
  return data;
};

export const recoverCategory = async (id: string): Promise<{ message: string }> => {
  const { data } = await api.put(`/categories/recover/${id}`);
  return data;
};
