import { getCustomerToken } from "@/contexts/CustomerAuthContext";

export async function customerRequest(method: string, url: string, body?: any) {
  const token = getCustomerToken();
  const headers: Record<string, string> = {};
  if (body) headers["Content-Type"] = "application/json";
  if (token) headers["Authorization"] = `Bearer ${token}`;
  const res = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
    credentials: "include",
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Request failed" }));
    throw new Error(err.error || err.message || "Request failed");
  }
  if (res.status === 204) return null;
  return res.json();
}
