export async function serverCookieHeaders(): Promise<Record<string, string>> {
  if (typeof window !== "undefined") return {};

  const { cookies } = await import("next/headers");
  const cookieStore = await cookies();
  const cookieHeader = cookieStore.toString();
  return cookieHeader ? { Cookie: cookieHeader } : {};
}
