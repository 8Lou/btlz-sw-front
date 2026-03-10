import { Role } from '@/app/settings/types/types';
import {
  ALL_CABINETS,
  canEditCabinetAssignments,
  canDeleteWorkspaceMember,
  canInviteUsers,
  canManageCabinetTokens,
  getAccessibleCabinetIds,
  getActorRole,
  hasCabinetAccess,
} from './roleAccess';

describe('roleAccess', () => {
  const allCabinets = ['cab-1', 'cab-2', 'cab-3'];

  it('owner has access to all cabinets', () => {
    expect(
      getAccessibleCabinetIds({
        role: Role.Owner,
        assignedCabinetIds: [],
        allCabinetIds: allCabinets,
      }),
    ).toEqual(allCabinets);
  });

  it('admin has access only to assigned cabinets', () => {
    expect(
      getAccessibleCabinetIds({
        role: Role.Admin,
        assignedCabinetIds: ['cab-2'],
        allCabinetIds: allCabinets,
      }),
    ).toEqual(['cab-2']);
  });

  it('admin assigned to ALL_CABINETS gets access to all cabinets', () => {
    expect(
      getAccessibleCabinetIds({
        role: Role.Admin,
        assignedCabinetIds: [ALL_CABINETS],
        allCabinetIds: allCabinets,
      }),
    ).toEqual(allCabinets);
  });

  it('filters unknown assigned cabinets out', () => {
    expect(
      getAccessibleCabinetIds({
        role: Role.Admin,
        assignedCabinetIds: ['cab-2', 'missing'],
        allCabinetIds: allCabinets,
      }),
    ).toEqual(['cab-2']);
  });

  it('hasCabinetAccess returns true only for accessible cabinet', () => {
    expect(
      hasCabinetAccess({
        role: Role.Admin,
        assignedCabinetIds: ['cab-2'],
        allCabinetIds: allCabinets,
        cabinetId: 'cab-2',
      }),
    ).toBe(true);

    expect(
      hasCabinetAccess({
        role: Role.Admin,
        assignedCabinetIds: ['cab-2'],
        allCabinetIds: allCabinets,
        cabinetId: 'cab-1',
      }),
    ).toBe(false);
  });

  it('owner cabinet assignments are not editable', () => {
    expect(canEditCabinetAssignments({ actorRole: Role.Owner, targetRole: Role.Owner })).toBe(
      false,
    );
    expect(canEditCabinetAssignments({ actorRole: Role.Admin, targetRole: Role.Admin })).toBe(
      false,
    );
    expect(canEditCabinetAssignments({ actorRole: Role.Owner, targetRole: Role.Admin })).toBe(true);
  });

  it('getActorRole returns owner only when current user is workspace owner', () => {
    expect(getActorRole({ workspaceOwnerId: 1, currentUserId: 1 })).toBe(Role.Owner);
    expect(getActorRole({ workspaceOwnerId: 1, currentUserId: 2 })).toBe(Role.Admin);
    expect(getActorRole({ workspaceOwnerId: 1, currentUserId: null })).toBe(Role.Admin);
  });

  it('only owner can invite users', () => {
    expect(canInviteUsers(Role.Owner)).toBe(true);
    expect(canInviteUsers(Role.Admin)).toBe(false);
  });

  it('only owner can manage cabinet tokens', () => {
    expect(canManageCabinetTokens(Role.Owner)).toBe(true);
    expect(canManageCabinetTokens(Role.Admin)).toBe(false);
  });

  it('only owner can delete non-owner members', () => {
    expect(canDeleteWorkspaceMember({ actorRole: Role.Owner, targetRole: Role.Admin })).toBe(true);
    expect(canDeleteWorkspaceMember({ actorRole: Role.Owner, targetRole: Role.Owner })).toBe(false);
    expect(canDeleteWorkspaceMember({ actorRole: Role.Admin, targetRole: Role.Admin })).toBe(false);
  });
});
