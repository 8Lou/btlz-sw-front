import { Role, UserRow, Cabinet } from '@/app/settings/types/types';

const createCabinet = (name: string, sid?: string): Cabinet => ({
  sid: sid || `mock-sid-${name.toLowerCase().replace(/\s+/g, '-')}`,
  name,
});

export const mockUsersData: UserRow[] = [
  {
    id: '1',
    name: 'Константин',
    email: 'kostya88@mail.ru',
    cabinets: [],
    sections: ['Все'],
    sku: ['Все'],
    role: Role.Owner,
  },
  {
    id: '2',
    name: 'Александра',
    email: 'sasha@mail.ru',
    cabinets: Array(10)
      .fill(null)
      .map((_, index) =>
        createCabinet(`ИП Александра А. В. ${index + 1}`, `mock-sid-alexandra-${index + 1}`),
      ),
    sections: ['Название раздела'],
    sku: ['3456345664543', '234523525235'],
    role: Role.Admin,
  },
  {
    id: '3',
    name: 'Максим',
    email: 'max@mail.ru',
    cabinets: [createCabinet('ИП Максим')],
    sections: ['Название раздела'],
    sku: ['345636346346'],
    role: Role.Admin,
  },
  {
    id: '4',
    name: 'Екатерина',
    email: 'katya2023@mail.ru',
    cabinets: [createCabinet('ИП Екатерина')],
    sections: ['Название раздела'],
    sku: ['678965432345'],
    role: Role.Admin,
  },
  {
    id: '5',
    name: 'Дмитрий',
    email: 'dimitry123@mail.ru',
    cabinets: [createCabinet('ИП Дмитрий')],
    sections: ['Название раздела'],
    sku: ['456789567890', '123456789012'],
    role: Role.Admin,
  },
  {
    id: '6',
    name: 'Ирина',
    email: 'irina_n@mail.ru',
    cabinets: [createCabinet('ИП Ирина')],
    sections: ['Название раздела'],
    sku: ['789654321987'],
    role: Role.Admin,
  },
  {
    id: '7',
    name: 'Татьяна',
    email: 'tanya88@mail.ru',
    cabinets: [createCabinet('ИП Татьяна')],
    sections: ['Название раздела'],
    sku: ['345636346346'],
    role: Role.Admin,
  },
  {
    id: '8',
    name: 'Сергей',
    email: 'sergey@mail.ru',
    cabinets: [createCabinet('ИП Сергей')],
    sections: ['Название раздела'],
    sku: ['345636346346'],
    role: Role.Admin,
  },
];
