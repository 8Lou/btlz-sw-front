import { Cabinet } from '@/app/settings/types/types';

export const getAllCabinetsFromMembers = (users: Array<{ cabinets?: Cabinet[] }>): Cabinet[] => {
  const cabinetMap = new Map<string, Cabinet>();

  users.forEach((user) => {
    if (user.cabinets && Array.isArray(user.cabinets)) {
      user.cabinets.forEach((cabinet) => {
        if (cabinet.sid && !cabinetMap.has(cabinet.sid)) {
          cabinetMap.set(cabinet.sid, cabinet);
        }
      });
    }
  });

  return Array.from(cabinetMap.values());
};

