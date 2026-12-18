import { Transform } from 'class-transformer';
import { Equals, IsEmail, IsIn, IsNotEmpty, IsOptional, IsString, Matches } from 'class-validator';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;
const trimLower = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim().toLowerCase() : value;

export const PHONE_REGEX = /^\+[1-9]\d{7,14}$/;
export const PASSWORD_REGEX = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;

export class RegisterDto {
  @Transform(trim) @IsString() @IsNotEmpty() lastName!: string;
  @Transform(trim) @IsString() @IsNotEmpty() firstNames!: string;
  @Transform(trim) @Matches(PHONE_REGEX) phone!: string;
  @Transform(trimLower) @IsEmail() email!: string;
  @Transform(trim) @IsString() @IsNotEmpty() profession!: string;
  @IsString() @Matches(PASSWORD_REGEX) password!: string;
  @IsOptional() @IsIn(['delegator', 'collaborator']) role: 'delegator' | 'collaborator' = 'delegator';
  @IsOptional() @Equals(true) acceptTerms: boolean = true;
}