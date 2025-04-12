// src/mapper-profiles/contactus.profile.ts

import {
  ContactUsDto,
  CreateContactUsDto,
  UpdateContactUsDto,
  ContactUsResponseDto,
  ContactUsListResponseDto
} from '@/dtos/contactus.dto';
import contactus from '@/models/contactus';
import { MappingProfile, createMap, forMember, mapFrom } from '@automapper/core';

export const contactusProfile: MappingProfile = (mapper) => {
  // Mapping from contactus to ContactUsDto
  createMap(
    mapper,
    contactus,
    ContactUsDto,
    forMember((d) => d.id, mapFrom((s) => s.id)),
    forMember((d) => d.name, mapFrom((s) => s.name)),
    forMember((d) => d.email, mapFrom((s) => s.email)),
    forMember((d) => d.message, mapFrom((s) => s.message)),
    forMember((d) => d.status, mapFrom((s) => s.status)),
    forMember((d) => d.note, mapFrom((s) => s.note)),
    forMember((d) => d.locationId, mapFrom((s) => s.locationId)),
  );

  // Mapping from CreateContactUsDto to contactus
  createMap(
    mapper,
    CreateContactUsDto,
    contactus,
    forMember((d) => d.name, mapFrom((s) => s.name)),
    forMember((d) => d.email, mapFrom((s) => s.email)),
    forMember((d) => d.message, mapFrom((s) => s.message)),
    forMember((d) => d.status, mapFrom((s) => s.status)),
    forMember((d) => d.note, mapFrom((s) => s.note)),
    forMember((d) => d.locationId, mapFrom((s) => s.locationId))
  );

  // Mapping from UpdateContactUsDto to contactus
  createMap(
    mapper,
    UpdateContactUsDto,
    contactus,
    forMember((d) => d.name, mapFrom((s) => s.name)),
    forMember((d) => d.email, mapFrom((s) => s.email)),
    forMember((d) => d.message, mapFrom((s) => s.message)),
    forMember((d) => d.status, mapFrom((s) => s.status)),
    forMember((d) => d.note, mapFrom((s) => s.note)),
    forMember((d) => d.locationId, mapFrom((s) => s.locationId))
  );

  // Mapping from contactus to ContactUsResponseDto
  createMap(
    mapper,
    contactus,
    ContactUsResponseDto,
    forMember((d) => d.id, mapFrom((s) => s.id)),
    forMember((d) => d.name, mapFrom((s) => s.name)),
    forMember((d) => d.email, mapFrom((s) => s.email)),
    forMember((d) => d.message, mapFrom((s) => s.message)),
    forMember((d) => d.status, mapFrom((s) => s.status)),
    forMember((d) => d.note, mapFrom((s) => s.note)),
    forMember((d) => d.locationId, mapFrom((s) => s.locationId)),
  );

  // Mapping from contactus to ContactUsListResponseDto
  createMap(
    mapper,
    contactus,
    ContactUsListResponseDto,
    forMember((d) => d.id, mapFrom((s) => s.id)),
    forMember((d) => d.name, mapFrom((s) => s.name)),
    forMember((d) => d.email, mapFrom((s) => s.email)),
    forMember((d) => d.message, mapFrom((s) => s.message)),
    forMember((d) => d.status, mapFrom((s) => s.status)),
    forMember((d) => d.note, mapFrom((s) => s.note)),
    forMember((d) => d.locationId, mapFrom((s) => s.locationId)),
  );
};
