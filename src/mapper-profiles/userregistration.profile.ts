//src/mapper-profiles/userregistration.profile.ts

import { 
  UserRegistrationDto, 
  CreateUserRegistrationDto, 
  UpdateUserRegistrationDto, 
  UserRegistrationResponseDto 
} from '@/dtos/userregistration.dto';
import UserRegistration from '@/models/userRegistration';
import { MappingProfile, createMap, forMember, mapFrom } from '@automapper/core';
export const userRegistrationProfile: MappingProfile = (mapper) => {
  createMap(
    mapper,
    UserRegistration,
    UserRegistrationDto,
    forMember((d) => d.id, mapFrom((s: UserRegistration) => s.id)),
    forMember((d) => d.mobileNumber, mapFrom((s: UserRegistration) => s.mobileNumber ?? null)),
    forMember((d) => d.otp, mapFrom((s: UserRegistration) => s.otp ? s.otp.toString() : null)),  // ✅ Convert OTP to string
    forMember((d) => d.numberOfOtpSent, mapFrom((s: UserRegistration) => Number(s.numberOfOtpSent) ?? 0)),  // ✅ Ensure number
    forMember((d) => d.numberOfOtpTried, mapFrom((s: UserRegistration) => Number(s.numberOfOtpTried) ?? 0)), // ✅ Ensure number
  );
  
  createMap(
    mapper,
    CreateUserRegistrationDto,
    UserRegistration,
    forMember((d) => d.mobileNumber, mapFrom((s) => s.mobileNumber)),
    forMember((d) => d.otp, mapFrom((s) => s.otp ? s.otp.toString() : null)), // ✅ Convert OTP
    forMember((d) => d.numberOfOtpSent, mapFrom((s) => Number(s.numberOfOtpSent))),  // ✅ Ensure number
    forMember((d) => d.numberOfOtpTried, mapFrom((s) => Number(s.numberOfOtpTried))), // ✅ Ensure number
  );

  createMap(
    mapper,
    UpdateUserRegistrationDto,
    UserRegistration,
    forMember((d) => d.mobileNumber, mapFrom((s: UpdateUserRegistrationDto) => s.mobileNumber ?? null)),
    forMember((d) => d.otp, mapFrom((s: UpdateUserRegistrationDto) => s.otp ? s.otp.toString() : null)), // ✅ Convert OTP
    forMember((d) => d.numberOfOtpSent, mapFrom((s: UpdateUserRegistrationDto) => Number(s.numberOfOtpSent) ?? 0)), // ✅ Ensure number
    forMember((d) => d.numberOfOtpTried, mapFrom((s: UpdateUserRegistrationDto) => Number(s.numberOfOtpTried) ?? 0)), // ✅ Ensure number
    forMember((d) => d.updatedAt, mapFrom(() => new Date())),
  );

  createMap(
    mapper,
    UserRegistration,
    UserRegistrationResponseDto,
    forMember((d) => d.id, mapFrom((s: UserRegistration) => s.id)),
    forMember((d) => d.mobileNumber, mapFrom((s: UserRegistration) => s.mobileNumber ?? null)),
    forMember((d) => d.otp, mapFrom((s: UserRegistration) => s.otp ? s.otp.toString() : null)), // ✅ Convert OTP
    forMember((d) => d.numberOfOtpSent, mapFrom((s: UserRegistration) => Number(s.numberOfOtpSent) ?? 0)), // ✅ Ensure number
    forMember((d) => d.numberOfOtpTried, mapFrom((s: UserRegistration) => Number(s.numberOfOtpTried) ?? 0)), // ✅ Ensure number
  );

};
