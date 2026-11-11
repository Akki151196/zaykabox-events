import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

interface SafeUser {
  id: string;
  username: string | null;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  profileImageUrl: string | null;
  role: string;
  createdAt: string | null;
  updatedAt: string | null;
}

function getAuthToken(): string | null {
  try {
    return sessionStorage.getItem("auth_token");
  } catch {
    return null;
  }
}

function setAuthToken(token: string | null) {
  try {
    if (token) {
      sessionStorage.setItem("auth_token", token);
    } else {
      sessionStorage.removeItem("auth_token");
    }
  } catch {}
}

async function readJson(response: Response): Promise<any> {
  const contentType = response.headers.get("content-type") || "";
  const text = await response.text();
  if (!contentType.includes("application/json")) {
    throw new Error(
      `The admin API is not reachable (HTTP ${response.status}). ` +
        "Make sure the latest version is deployed with the serverless API."
    );
  }
  try {
    return text ? JSON.parse(text) : {};
  } catch {
    throw new Error("The server returned an invalid response.");
  }
}

async function fetchUser(): Promise<SafeUser | null> {
  const headers: Record<string, string> = {};
  const token = getAuthToken();
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch("/api/auth/user", {
    credentials: "include",
    headers,
  });

  if (response.status === 401) {
    setAuthToken(null);
    return null;
  }

  if (!response.ok) {
    const data = await readJson(response).catch(() => ({}));
    throw new Error(data.message || data.error || `Could not load session (HTTP ${response.status})`);
  }

  return readJson(response);
}

async function loginFn(credentials: { username: string; password: string }): Promise<SafeUser> {
  const response = await fetch("/api/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(credentials),
  });

  const data = await readJson(response);

  if (!response.ok) {
    throw new Error(data.message || data.error || `Login failed (HTTP ${response.status})`);
  }
  if (data.token) {
    setAuthToken(data.token);
  }

  const { token: _, ...user } = data;
  return user;
}

async function logoutFn(): Promise<void> {
  const headers: Record<string, string> = {};
  const token = getAuthToken();
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  await fetch("/api/logout", {
    method: "POST",
    credentials: "include",
    headers,
  });
  setAuthToken(null);
}

export { getAuthToken };

export function useAuth() {
  const queryClient = useQueryClient();
  const { data: user, isLoading } = useQuery<SafeUser | null>({
    queryKey: ["/api/auth/user"],
    queryFn: fetchUser,
    retry: false,
    staleTime: 1000 * 60 * 5,
  });

  const loginMutation = useMutation({
    mutationFn: loginFn,
    onSuccess: (data) => {
      queryClient.setQueryData(["/api/auth/user"], data);
    },
  });

  const logoutMutation = useMutation({
    mutationFn: logoutFn,
    onSuccess: () => {
      queryClient.setQueryData(["/api/auth/user"], null);
    },
  });

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
    login: loginMutation.mutateAsync,
    loginError: loginMutation.error,
    isLoggingIn: loginMutation.isPending,
    logout: logoutMutation.mutate,
    isLoggingOut: logoutMutation.isPending,
  };
}