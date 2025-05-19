//src/mapper-profiles/user.profile.ts
import { UserDto, UpdateUserDto, CreateUserDto, UserListResponseDto } from '@/dtos/user.dto';
import user from '@/models/user';
import { MappingProfile, createMap, forMember, mapFrom } from '@automapper/core';

export const userProfile: MappingProfile = (mapper) => {
  // Mapping from user to UserDto
  createMap(
    mapper,
    user,
    UserDto,
    forMember((d) => d.id, mapFrom((s: user) => s.id)),
    forMember((d) => d.mobileNumber, mapFrom((s: user) => s.mobileNumber ?? undefined)),
    forMember((d) => d.fullName, mapFrom((s: user) => s.fullName ?? undefined)),
    forMember((d) => d.roleId, mapFrom((s: user) => s.roleId ?? undefined)),
    forMember((d) => d.isMobileConfirmed, mapFrom((s: user) => Boolean(s.isMobileConfirmed))),
    forMember((d) => d.isDeleted, mapFrom((s: user) => Boolean(s.isDeleted))),
    forMember((d) => d.createdBy, mapFrom((s: user) => s.createdBy ?? undefined)),
    forMember((d) => d.updatedBy, mapFrom((s: user) => s.updatedBy ?? undefined)),
    forMember((d) => d.deletedBy, mapFrom((s: user) => s.deletedBy ?? undefined))
  );

  // Mapping from CreateUserDto to user
  createMap(
    mapper,
    CreateUserDto,
    user,
    forMember((d) => d.mobileNumber, mapFrom((s: CreateUserDto) => s.mobileNumber ?? undefined)),
    forMember((d) => d.fullName, mapFrom((s: CreateUserDto) => s.fullName ?? undefined)),
    forMember((d) => d.roleId, mapFrom((s: CreateUserDto) => s.roleId ?? undefined)),
    forMember((d) => d.isMobileConfirmed, mapFrom((s: CreateUserDto) => Boolean(s.isMobileConfirmed))),
    forMember((d) => d.isDeleted, mapFrom((s: CreateUserDto) => Boolean(s.isDeleted))),
    forMember((d) => d.createdBy, mapFrom((s: CreateUserDto) => s.createdBy ?? undefined)),
    forMember((d) => d.updatedBy, mapFrom((s: CreateUserDto) => s.updatedBy ?? undefined)),
    forMember((d) => d.deletedBy, mapFrom((s: CreateUserDto) => s.deletedBy ?? undefined))
  );

  // Mapping from UpdateUserDto to user
  createMap(
    mapper,
    UpdateUserDto,
    user,
    forMember((d) => d.id, mapFrom((s: UpdateUserDto) => s.id ?? undefined)),
    forMember((d) => d.mobileNumber, mapFrom((s: UpdateUserDto) => s.mobileNumber ?? undefined)),
    forMember((d) => d.fullName, mapFrom((s: UpdateUserDto) => s.fullName ?? undefined)),
    forMember((d) => d.roleId, mapFrom((s: UpdateUserDto) => s.roleId ?? undefined)),
    forMember((d) => d.isMobileConfirmed, mapFrom((s: UpdateUserDto) => Boolean(s.isMobileConfirmed))),
    forMember((d) => d.isDeleted, mapFrom((s: UpdateUserDto) => Boolean(s.isDeleted))),
    forMember((d) => d.createdBy, mapFrom((s: UpdateUserDto) => s.createdBy ?? undefined)),
    forMember((d) => d.updatedBy, mapFrom((s: UpdateUserDto) => s.updatedBy ?? undefined)),
    forMember((d) => d.deletedBy, mapFrom((s: UpdateUserDto) => s.deletedBy ?? undefined))
  );

  // Mapping from user to UserListResponseDto
  createMap(
    mapper,
    user,
    UserListResponseDto,
    forMember((d) => d.id, mapFrom((s: user) => s.id)),
    forMember((d) => d.mobileNumber, mapFrom((s: user) => s.mobileNumber ?? undefined)),
    forMember((d) => d.fullName, mapFrom((s: user) => s.fullName ?? undefined)),
    forMember((d) => d.roleId, mapFrom((s: user) => s.roleId ?? undefined)),
    forMember((d) => d.isMobileConfirmed, mapFrom((s: user) => Boolean(s.isMobileConfirmed))),
    forMember((d) => d.isDeleted, mapFrom((s: user) => Boolean(s.isDeleted)))
  );
};
