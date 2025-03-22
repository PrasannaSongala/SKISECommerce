//src/mapper-profiles/notifications.profile.ts

import { CreateNotificationDto, UpdateNotificationDto } from "@/dtos/notifications.dto";
import Notification from "@/models/notifications";
import { MappingProfile, createMap, forMember, mapFrom } from "@automapper/core";

export const notificationProfile: MappingProfile = (mapper) => {
  // Mapping from CreateNotificationDto to Notification
  createMap(
    mapper,
    CreateNotificationDto,
    Notification,
    forMember((d) => d.userId, mapFrom((s: CreateNotificationDto) => s.userId)),
    forMember((d) => d.orderId, mapFrom((s: CreateNotificationDto) => s.orderId ?? null)),
    forMember((d) => d.type, mapFrom((s: CreateNotificationDto) => s.type)),
    forMember((d) => d.message, mapFrom((s: CreateNotificationDto) => s.message)),
    forMember((d) => d.isRead, mapFrom((s: CreateNotificationDto) => s.isRead ?? false))
  );

  // Mapping from UpdateNotificationDto to Notification
  createMap(
    mapper,
    UpdateNotificationDto,
    Notification,
    forMember((d) => d.isRead, mapFrom((s: UpdateNotificationDto) => s.isRead ?? false))
  );
};
