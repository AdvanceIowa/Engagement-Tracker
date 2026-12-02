export interface LogInData {
  email: string;
  password: string;
}

export interface ForgotPasswordEmailData {
  email: string;
}

export interface ResetPasswordData {
  newPassword: string;
  newPasswordConfirmation: string;
}

export interface SetFirstPasswordData {
  password: string;
  confirmPassword: string;
}

export interface ChangePasswordData {
  currentPassword: string;
  newPassword: string;
  newPasswordConfirmation: string;
}
