import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { getUsers } from '@/api/api';
import { Cabinet, UserRow } from '@/app/settings/types/types';
import { getAllCabinetsFromMembers } from '@/shared/utils/getAllCabinetsFromMembers';

export const useCabinets = (): { cabinets: Cabinet[]; loading: boolean } => {
  const params = useParams();
  const workspaceId = params?.id as string | undefined;
  const [cabinets, setCabinets] = useState<Cabinet[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!workspaceId) {
      setCabinets([]);

      return;
    }

    setLoading(true);
    type ApiUser = Omit<UserRow, 'cabinets'> & { cabinets?: Cabinet[] };
    type GetUsersResponse = { data: ApiUser[]; message: string; success?: boolean };

    getUsers<GetUsersResponse>(workspaceId)
      .then((res) => {
        const allCabinets = getAllCabinetsFromMembers(res.data || []);

        setCabinets(allCabinets);
      })
      .catch((error) => {
        console.error('Failed to load cabinets:', error);
        setCabinets([]);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [workspaceId]);

  return { cabinets, loading };
};
