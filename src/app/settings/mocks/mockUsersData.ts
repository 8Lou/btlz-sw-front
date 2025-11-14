export interface UserRow extends Record<string, unknown> {
  id: string;
  name: string;
  email: string;
  cabinets: string[];
  sections: string[];
  sku: string[];
  role: 'Владелец' | 'Администратор' | 'Наблюдатель' | 'Редактор';
  canDelete: boolean;
}

export const mockUsersData: UserRow[] = [
  {
    id: '1',
    name: 'Константин',
    email: 'kostya88@mail.ru',
    cabinets: ['Все'],
    sections: ['Все'],
    sku: ['Все'],
    role: 'Владелец',
    canDelete: false,
  },
  {
    id: '2',
    name: 'Александра',
    email: 'sasha@mail.ru',
    cabinets: ['Wildberries'],
    sections: ['Название раздела'],
    sku: ['3456345664543', '234523525235'],
    role: 'Администратор',
    canDelete: true,
  },
  {
    id: '3',
    name: 'Максим',
    email: 'max@mail.ru',
    cabinets: ['Ozon'],
    sections: ['Название раздела'],
    sku: ['345636346346'],
    role: 'Администратор',
    canDelete: true,
  },
  {
    id: '4',
    name: 'Екатерина',
    email: 'katya2023@mail.ru',
    cabinets: ['Wildberries'],
    sections: ['Название раздела'],
    sku: ['678965432345'],
    role: 'Наблюдатель',
    canDelete: true,
  },
  {
    id: '5',
    name: 'Дмитрий',
    email: 'dimitry123@mail.ru',
    cabinets: ['Wildberries'],
    sections: ['Название раздела'],
    sku: ['456789567890', '123456789012'],
    role: 'Редактор',
    canDelete: true,
  },
  {
    id: '6',
    name: 'Ирина',
    email: 'irina_n@mail.ru',
    cabinets: ['Wildberries'],
    sections: ['Название раздела'],
    sku: ['789654321987'],
    role: 'Редактор',
    canDelete: true,
  },
  {
    id: '7',
    name: 'Татьяна',
    email: 'tanya88@mail.ru',
    cabinets: ['Ozon'],
    sections: ['Название раздела'],
    sku: ['345636346346'],
    role: 'Наблюдатель',
    canDelete: true,
  },
  {
    id: '8',
    name: 'Сергей',
    email: 'sergey@mail.ru',
    cabinets: ['Ozon'],
    sections: ['Название раздела'],
    sku: ['345636346346'],
    role: 'Редактор',
    canDelete: true,
  },
];

