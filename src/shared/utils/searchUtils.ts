const toLowercaseStrings = (values: (string | undefined)[]): string[] =>
  values.reduce<string[]>(
    (acc, v) => (typeof v === 'string' ? [...acc, v.toLowerCase()] : acc),
    [],
  );

export const searchAny = (query: string, values: (string | undefined)[]): boolean =>
  toLowercaseStrings(values).some((v) => v.includes(query.toLowerCase()));
