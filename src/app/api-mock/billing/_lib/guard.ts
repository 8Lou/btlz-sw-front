export function assertMockEnabled(): void {
  if (
    process.env.NODE_ENV === 'production' &&
    process.env.NEXT_PUBLIC_USE_BILLING_API_MOCK !== 'true'
  ) {
    throw new Response(null, { status: 404 });
  }
}

export function jsonOk<T>(data: T, init?: ResponseInit): Response {
  return Response.json(data, init);
}

export function jsonError(status: number, message: string): Response {
  return Response.json({ message }, { status });
}
