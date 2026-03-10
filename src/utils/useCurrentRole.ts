import { useAuth } from '@/contexts/AuthContext';
import { useWorkspace } from '@/contexts/WorkspaceContext';
import { Role } from '@/app/settings/types/types';

export function useCurrentRole(): Role | null {
  const { user } = useAuth();
  const { workspace } = useWorkspace();

  if (!user || !workspace || !user.roles) {
    return null;
  }

  const workspaceIdNum =
    typeof workspace.id === 'string' ? parseInt(workspace.id, 10) : workspace.id;
  const userRole = user.roles.find((role) => role.workspaceId === workspaceIdNum);

  if (!userRole) {
    return null;
  }

  return userRole.role === Role.Owner ? Role.Owner : Role.Admin;
}
