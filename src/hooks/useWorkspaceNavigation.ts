import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext/ToastContext';
import { ToastType } from '@/contexts/ToastContext/types';

export const useWorkspaceNavigation = () => {
  const router = useRouter();
  const { user } = useAuth();
  const { showToast } = useToast();

  const navigateToWorkspaceRoute = (route: string, requiresWorkspace: boolean = true) => {
    if (!requiresWorkspace) {
      router.push(route);
      return;
    }

    const workspaceId = user?.workspaceIds?.[0];
    
    if (!workspaceId) {
      showToast('Для работы с этим разделом необходимо создать рабочее пространство', ToastType.Warning);
      return;
    }

    router.push(route);
  };

  return { navigateToWorkspaceRoute };
};

