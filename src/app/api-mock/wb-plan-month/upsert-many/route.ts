export async function POST(): Promise<Response> {
  // Имитация успешного сохранения без запроса к реальному бэкенду
  return new Response(null, { status: 200 });
}
