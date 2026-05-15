export const resolveUserFromAuthorization = async (
  authorization: string,
): Promise<{ id: number } | null> => {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;

  if (!apiUrl) return null;

  try {
    const res = await fetch(`${apiUrl}/users/me`, {
      method: 'GET',
      headers: { Authorization: authorization },
    });

    if (!res.ok) return null;

    const data = await res.json();

    const user = data?.data ?? data;

    if (user && typeof user.id === 'number') return { id: user.id };

    return null;
  } catch {
    return null;
  }
};
