import {
  ChangePasswordData,
  ForgotPasswordEmailData,
  LogInData,
  ResetPasswordData,
  SetFirstPasswordData,
} from "@/lib/dto/auth.dto";
import api from "../axios/api";

export const logIn = async (data: LogInData) => {
  const res = await api.post("/auth/login", data);
  return res.data;
};

export const logOut = async () => {
  await api.post("/auth/logout");
};

export const setFirstTimePassword = async (
  token: string,
  data: SetFirstPasswordData,
) => {
  const res = await api.put(`/auth/set-first-password/${token}`, data);
  return res.data;
};

export const changePassword = async (data: ChangePasswordData) => {
  const res = await api.put("/auth/change-password", data);
  return res.data;
};

export const sendForgotPasswordEmail = async (
  data: ForgotPasswordEmailData,
) => {
  const res = await api.post("/auth/forgot-password", data);
  return res.data;
};

export const resetPassword = async (
  token: string,
  data: ResetPasswordData,
) => {
  const res = await api.put(`/auth/reset-password/${token}`, data);
  return res.data;
};
