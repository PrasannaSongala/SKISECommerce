//src/mapper-profiles/userLoginProfile.ts

import { UserLoginDto, CreateUserLoginDto, UpdateUserLoginDto, UserLoginListResponseDto } from '@/dtos/userLogin.dto';
import UserLogin from '@/models/userLogin';
import { MappingProfile, createMap, forMember, mapFrom } from '@automapper/core';

export const userLoginProfile: MappingProfile = (mapper) => {
  // Mapping from UserLogin to UserLoginDto
  createMap(
    mapper,
    UserLogin,
    UserLoginDto,
    forMember((d) => d.userName, mapFrom((s: UserLogin) => s.userName)),
    forMember((d) => d.password, mapFrom((s: UserLogin) => s.password ?? null)),
    forMember((d) => d.salt, mapFrom((s: UserLogin) => s.salt ?? null)),
    forMember((d) => d.userId, mapFrom((s: UserLogin) => s.userId ?? null)),
    forMember((d) => d.createdAt, mapFrom((s: UserLogin) => s.createdAt)),
    forMember((d) => d.updatedAt, mapFrom((s: UserLogin) => s.updatedAt))
  );

  // Mapping from CreateUserLoginDto to UserLogin
  createMap(
    mapper,
    CreateUserLoginDto,
    UserLogin,
    forMember((d) => d.userName, mapFrom((s: CreateUserLoginDto) => s.userName)),
    forMember((d) => d.password, mapFrom((s: CreateUserLoginDto) => s.password ?? null)),
    forMember((d) => d.salt, mapFrom((s: CreateUserLoginDto) => s.salt ?? null)),
    forMember((d) => d.userId, mapFrom((s: CreateUserLoginDto) => s.userId ?? null))
  );

  // Mapping from UpdateUserLoginDto to UserLogin
  createMap(
    mapper,
    UpdateUserLoginDto,
    UserLogin,
    forMember((d) => d.userName, mapFrom((s: UpdateUserLoginDto) => s.userName ?? null)),
    forMember((d) => d.password, mapFrom((s: UpdateUserLoginDto) => s.password ?? null)),
    forMember((d) => d.salt, mapFrom((s: UpdateUserLoginDto) => s.salt ?? null)),
    forMember((d) => d.userId, mapFrom((s: UpdateUserLoginDto) => s.userId ?? null))
  );

  // Mapping from UserLogin to UserLoginListResponseDto
  createMap(
    mapper,
    UserLogin,
    UserLoginListResponseDto,
    forMember((d) => d.userName, mapFrom((s: UserLogin) => s.userName)),
    forMember((d) => d.password, mapFrom((s: UserLogin) => s.password ?? null)),
    forMember((d) => d.salt, mapFrom((s: UserLogin) => s.salt ?? null)),
    forMember((d) => d.userId, mapFrom((s: UserLogin) => s.userId ?? null)),
    forMember((d) => d.createdAt, mapFrom((s: UserLogin) => s.createdAt)),
    forMember((d) => d.updatedAt, mapFrom((s: UserLogin) => s.updatedAt))
  );
};
