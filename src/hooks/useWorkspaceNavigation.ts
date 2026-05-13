import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext/ToastContext';
import { ToastType } from '@/contexts/ToastContext/types';
import { useWorkspace } from '@/contexts/WorkspaceContext';

export const useWorkspaceNavigation = () => {
  const router = useRouter();
  const { user } = useAuth();
  const { workspace } = useWorkspace();
  const params = useParams();
  const { showToast } = useToast();

  const navigateToWorkspaceRoute = (route: string, requiresWorkspace: boolean = true) => {
    if (!requiresWorkspace) {
      router.push(route);

      return;
    }

    const hasUserWorkspace = Boolean(user?.workspaceIds && user.workspaceIds.length > 0);
    const hasWorkspaceFromContext = Boolean(workspace?.id);
    const hasWorkspaceFromUrl = typeof params?.id === 'string' && params.id !== '';

    if (!hasUserWorkspace && !hasWorkspaceFromContext && !hasWorkspaceFromUrl) {
      showToast(
        'Для работы с этим разделом необходимо создать рабочее пространство',
        ToastType.Warning,
      );

      return;
    }

    router.push(route);
  };

  return { navigateToWorkspaceRoute };
};
