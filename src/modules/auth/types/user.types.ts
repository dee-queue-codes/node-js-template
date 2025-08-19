// User-facing DTOs (create/update/read) aligned to your User entity,
// while keeping credentials and server-managed fields out of write DTOs.

import type { AccountType, IdType } from '../models/user.model.js';

export type UserReadDto = {
  userId: string;
  email: string;
  firstName?: string;
  middleName?: string;
  lastName?: string;
  phoneNumber?: string;
  mobileNumber?: string;
  profileImg?: string;
  houseNumber?: string;
  streetName?: string;
  neighborhoodName?: string;
  city?: string;
  gpsAddress?: string;
  postalAddress?: string;
  country?: string;
  accountType: AccountType;
  idType: IdType;
  idNumber?: string;
  idDocument?: string;
  contactPersonFirstName?: string;
  contactPersonLastName?: string;
  contactPersonPhoneNumber?: string;
  jobsCreated: number;
  lastLogin?: string;
  roles?: string[];
};

export type UserCreateDto = {
  // NOTE: email & password belong in RegisterDto for public sign-up;
  // this DTO is for admin/system-created users (password set via separate flow).
  email: string;
  firstName?: string;
  middleName?: string;
  lastName?: string;
  phoneNumber?: string;
  mobileNumber?: string;
  profileImg?: string;
  houseNumber?: string;
  streetName?: string;
  neighborhoodName?: string;
  city?: string;
  gpsAddress?: string;
  postalAddress?: string;
  country?: string;
  accountType?: AccountType;
  idType?: IdType;
  idNumber?: string;
  idDocument?: string;
  contactPersonFirstName?: string;
  contactPersonLastName?: string;
  contactPersonPhoneNumber?: string;
  roles?: string[]; // role names to assign
};

export type UserUpdateDto = Partial<Omit<UserCreateDto, 'email'>> & {
  // Roles may be managed via dedicated endpoints; keep optional here
  roles?: string[];
};
