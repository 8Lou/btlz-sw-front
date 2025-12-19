import { useAuth } from '@/contexts/AuthContext';
import { useWorkspace } from '@/contexts/WorkspaceContext';
import { Role } from '@/app/settings/types/types';

export function useCurrentRole(): Role {
  const { user } = useAuth();
  const { workspace } = useWorkspace();

  if (!user || !workspace || !user.roles) {
    return Role.Admin;
  }

  const workspaceIdNum = typeof workspace.id === 'string' ? parseInt(workspace.id, 10) : workspace.id;
  const userRole = user.roles.find((role) => role.workspaceId === workspaceIdNum);

  if (!userRole) {
    return Role.Admin;
  }

  return userRole.role === 'owner' ? Role.Owner : Role.Admin;
}

