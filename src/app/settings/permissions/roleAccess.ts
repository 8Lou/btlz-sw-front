import { Role } from '@/app/settings/types/types';

export const ALL_CABINETS = 'Все';

export function getActorRole(params: {
  workspaceOwnerId?: number | null;
  currentUserId?: number | null;
}): Role {
  const { workspaceOwnerId, currentUserId } = params;

  return workspaceOwnerId && currentUserId && workspaceOwnerId === currentUserId
    ? Role.Owner
    : Role.Admin;
}

export function canInviteUsers(actorRole: Role): boolean {
  return actorRole === Role.Owner;
}

export function canManageCabinetTokens(actorRole: Role): boolean {
  return actorRole === Role.Owner;
}

export function canEditCabinetAssignments(params: { actorRole: Role; targetRole: Role }): boolean {
  const { actorRole, targetRole } = params;

  return actorRole === Role.Owner && targetRole !== Role.Owner;
}

export function canDeleteWorkspaceMember(params: { actorRole: Role; targetRole: Role }): boolean {
  const { actorRole, targetRole } = params;

  return actorRole === Role.Owner && targetRole !== Role.Owner;
}

export function getAccessibleCabinetIds(params: {
  role: Role;
  assignedCabinetIds: string[];
  allCabinetIds: string[];
}): string[] {
  const { role, assignedCabinetIds, allCabinetIds } = params;

  if (role === Role.Owner) {
    return allCabinetIds;
  }

  if (assignedCabinetIds.includes(ALL_CABINETS)) {
    return allCabinetIds;
  }

  const allSet = new Set(allCabinetIds);

  return assignedCabinetIds.filter((id) => allSet.has(id));
}

export function hasCabinetAccess(params: {
  role: Role;
  assignedCabinetIds: string[];
  allCabinetIds: string[];
  cabinetId: string;
}): boolean {
  const { cabinetId } = params;

  return getAccessibleCabinetIds(params).includes(cabinetId);
}
