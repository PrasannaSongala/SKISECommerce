//src/mapper-profiles/inventorylist.profile.ts

import {
  InventoryListDto,
  CreateInventoryListDto,
  UpdateInventoryListDto,
  InventoryListResponseDto,
  InventoryListListResponseDto,
} from '@/dtos/inventorylist.dto';

import inventorylist from '@/models/inventorylist';
import { MappingProfile, createMap, forMember, mapFrom } from '@automapper/core';

export const inventoryProfilelist: MappingProfile = (mapper) => {
  // Mapping from inventorylist to InventoryListResponseDto
  createMap(
    mapper,
    inventorylist,
    InventoryListResponseDto,
    forMember((d) => d.id, mapFrom((s) => Number(s.id))),
    forMember((d) => d.name, mapFrom((s) => s.name)),
    forMember((d) => d.brandId, mapFrom((s) => s.brandId)),
    forMember((d) => d.categoryId, mapFrom((s) => s.categoryId)),
    forMember((d) => d.locationId, mapFrom((s) => s.locationId)),
  );

  // Mapping from inventorylist to InventoryListListResponseDto
  createMap(
    mapper,
    inventorylist,
    InventoryListListResponseDto,
    forMember((d) => d.id, mapFrom((s) => Number(s.id))),
    forMember((d) => d.name, mapFrom((s) => s.name)),
    forMember((d) => d.brandId, mapFrom((s) => s.brandId)),
    forMember((d) => d.categoryId, mapFrom((s) => s.categoryId)),
    forMember((d) => d.locationId, mapFrom((s) => s.locationId)),
  );

  // Mapping from CreateInventoryListDto to inventorylist
  createMap(
    mapper,
    CreateInventoryListDto,
    inventorylist,
    forMember((d) => d.name, mapFrom((s) => s.name)),
    forMember((d) => d.brandId, mapFrom((s) => s.brandId)),
    forMember((d) => d.categoryId, mapFrom((s) => s.categoryId)),
    forMember((d) => d.locationId, mapFrom((s) => s.locationId)),
  );

  // Mapping from UpdateInventoryListDto to inventorylist
  createMap(
    mapper,
    UpdateInventoryListDto,
    inventorylist,
    forMember((d) => d.id, mapFrom((s) => Number(s.id))),
    forMember((d) => d.name, mapFrom((s) => s.name)),
    forMember((d) => d.brandId, mapFrom((s) => s.brandId)),
    forMember((d) => d.categoryId, mapFrom((s) => s.categoryId)),
    forMember((d) => d.locationId, mapFrom((s) => s.locationId)),
  );
};
