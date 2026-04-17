export const REGIONS = [
  'Central',
  'Northwest',
  'SouthCaucasus',
  'Volga',
  'Fareast',
  'Ural',
] as const;

export const REGION_RU: Record<(typeof REGIONS)[number], string> = {
  Central: 'Центральный',
  Northwest: 'Северо-Западный',
  SouthCaucasus: 'Южный Северо-Кавказский',
  Volga: 'Приволжский',
  Fareast: 'Дальневосточный + Сибирский',
  Ural: 'Уральский',
};
