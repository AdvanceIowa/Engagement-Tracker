import { IsEmail, IsNotEmpty, IsString, MinLength } from "class-validator";
import { Lowercase, Trim } from "../../decorator";

export class LogInDto {
  @IsNotEmpty()
  @IsEmail()
  @Trim()
  @Lowercase()
  email!: string;

  @IsNotEmpty()
  @IsString()
  password!: string;
}

export class SetFirstTimePassword {
  @IsNotEmpty()
  @IsString()
  @MinLength(8)
  password!: string;

  @MinLength(8)
  @IsNotEmpty()
  @IsString()
  confirmPassword!: string;
}

export class ChangePasswordDto {
  @IsNotEmpty()
  @IsString()
  currentPassword!: string;

  @MinLength(8)
  @IsNotEmpty()
  @IsString()
  newPassword!: string;

  @IsNotEmpty()
  @IsString()
  @MinLength(8)
  newPasswordConfirmation!: string;
}

export class ForgotPasswordDto {
  @IsEmail()
  @IsNotEmpty()
  @Trim()
  @Lowercase()
  email!: string;
}

export class ChangeForgottenPasswordDto {
  @IsNotEmpty()
  @IsString()
  @MinLength(8)
  newPassword!: string;

  @IsNotEmpty()
  @IsString()
  @MinLength(8)
  newPasswordConfirmation!: string;
}

export class EmailDto {
  @IsNotEmpty()
  @IsEmail()
  @Trim()
  @Lowercase()
  email!: string;
}