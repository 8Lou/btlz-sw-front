export const parseWorkspaceIdFromString = (raw?: string): number | undefined => {
  if (!raw) return undefined;

  const id = Number(raw);

  return Number.isFinite(id) ? id : undefined;
};

export const parseWorkspaceIdFromPathname = (pathname: string): number | undefined => {
  const segment = pathname.split('/').find((s) => /^\d+$/.test(s));

  return parseWorkspaceIdFromString(segment);
};
