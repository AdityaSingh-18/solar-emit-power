import { forceLogout } from "../utils/logout";

export const BASE_URL =
  process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

export const baseapi = async (
  endpoint: string,
  options: RequestInit = {}
) => {
  const token =
    typeof window !== "undefined"
      ? localStorage.getItem("token")
      : null;

  const isFormData =
    typeof FormData !== "undefined" &&
    options.body instanceof FormData;

  const headers = new Headers(options.headers);

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  // JSON request ke liye Content-Type add hoga
  // FormData ke liye browser boundary khud set karega
  if (!isFormData && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    credentials: "include",
    headers,
  });

  let data: any = null;

  try {
    data = await response.clone().json();
  } catch {
    data = null;
  }

  const tokenErrors = [
    "Access token missing",
    "Invalid token format",
    "Session expired, please login again",
    "Invalid or expired token",
  ];

  const isLogoutRoute =
    endpoint.includes("/api/auth/logout");

  if (
    !isLogoutRoute &&
    (
      response.status === 401 ||
      (
        data &&
        !data.success &&
        tokenErrors.includes(data.message)
      )
    )
  ) {
    await forceLogout();
    throw new Error("Session expired");
  }

  return response;
};