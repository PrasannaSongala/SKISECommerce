// src/mapper-profiles/orderrequestforcancellationlist.profile.ts

import {
  OrderRequestForCancellationDto,
  CreateOrderRequestForCancellationDto,
  UpdateOrderRequestForCancellationDto,
  OrderRequestForCancellationResponseDto,
} from '@/dtos/orderrequestforcancellationlist.dto';

import orderrequestforcancellationlist from '@/models/orderrequestforcancellationlist';
import { MappingProfile, createMap, forMember, mapFrom } from '@automapper/core';

export const orderRequestForCancellationProfile: MappingProfile = (mapper) => {
  // Model → DTO (Full)
  createMap(
    mapper,
    orderrequestforcancellationlist,
    OrderRequestForCancellationDto,
    forMember((d) => d.id, mapFrom((s) => s.id)),
    forMember((d) => d.reason, mapFrom((s) => s.reason)),
    forMember((d) => d.active, mapFrom((s) => Boolean(s.active))),
    forMember((d) => d.rejected, mapFrom((s) => Boolean(s.rejected))),
    forMember((d) => d.status, mapFrom((s) => s.status)),
    forMember((d) => d.orderId, mapFrom((s) => s.orderId)),
    forMember((d) => d.locationId, mapFrom((s) => s.locationId)),
    forMember((d) => d.createdAt, mapFrom((s) => s.createdAt)),
    forMember((d) => d.updatedAt, mapFrom((s) => s.updatedAt)),
  );

  // DTO (Create) → Model
  createMap(
    mapper,
    CreateOrderRequestForCancellationDto,
    orderrequestforcancellationlist,
    forMember((d) => d.reason, mapFrom((s) => s.reason ?? null)),
    forMember((d) => d.active, mapFrom((s) => s.active ?? false)),
    forMember((d) => d.rejected, mapFrom((s) => s.rejected ?? false)),
    forMember((d) => d.status, mapFrom((s) => s.status ?? null)),
    forMember((d) => d.orderId, mapFrom((s) => s.orderId ?? null)),
    forMember((d) => d.locationId, mapFrom((s) => s.locationId)),
  );

  // DTO (Update) → Model
  createMap(
    mapper,
    UpdateOrderRequestForCancellationDto,
    orderrequestforcancellationlist,
    forMember((d) => d.id, mapFrom((s) => s.id ?? null)),
    forMember((d) => d.reason, mapFrom((s) => s.reason ?? null)),
    forMember((d) => d.active, mapFrom((s) => s.active ?? null)),
    forMember((d) => d.rejected, mapFrom((s) => s.rejected ?? null)),
    forMember((d) => d.status, mapFrom((s) => s.status ?? null)),
    forMember((d) => d.orderId, mapFrom((s) => s.orderId ?? null)),
    forMember((d) => d.locationId, mapFrom((s) => s.locationId ?? null)),
  );

  // Model → Response DTO
  createMap(
    mapper,
    orderrequestforcancellationlist,
    OrderRequestForCancellationResponseDto,
    forMember((d) => d.id, mapFrom((s) => s.id)),
    forMember((d) => d.reason, mapFrom((s) => s.reason)),
    forMember((d) => d.active, mapFrom((s) => Boolean(s.active))),
    forMember((d) => d.rejected, mapFrom((s) => Boolean(s.rejected))),
    forMember((d) => d.status, mapFrom((s) => s.status)),
    forMember((d) => d.orderId, mapFrom((s) => s.orderId)),
    forMember((d) => d.locationId, mapFrom((s) => s.locationId)),
    forMember((d) => d.createdAt, mapFrom((s) => s.createdAt)),
    forMember((d) => d.updatedAt, mapFrom((s) => s.updatedAt)),
  );
};
