
const TOKEN_KEY = "bluefy-token";

const API_URL = (
  import.meta.env.VITE_API_URL || "https://backend-bluefy.onrender.com"
).replace(/\/$/, "") + "/api";

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const saveToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

export async function apiRequest(
  path,
  { method = "GET", body, auth = true } = {},
) {
  const headers = { Accept: "application/json" };

  if (body && !(body instanceof FormData))
    headers["Content-Type"] = "application/json";

  const token = getToken();

  if (auth && token) headers.Authorization = `Bearer ${token}`;

  let response;

  try {
    response = await fetch(`${API_URL}${path.startsWith("/") ? path : `/${path}`}`, {
      method,
      headers,
      body:
        body instanceof FormData ? body : body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error(
      "Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.",
    );
  }

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    const validation = result.errors && Object.values(result.errors).flat()[0];

    throw new Error(
      validation ||
        result.message ||
        `Falha ao comunicar com a API (${response.status}).`,
    );
  }

  return result;
}
