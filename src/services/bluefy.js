const BLUEFY_API_URL = "https://api.deezer.com";

const BLUEFY_PROXY_URL =
  import.meta.env.VITE_BLUEFY_PROXY_URL ?? "https://proxy.cors.dev/";

export const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:8000/api"
).replace(/\/$/, "");

function buildRequestUrl(path, params = {}) {
  const target = new URL(`${BLUEFY_API_URL}/${path.replace(/^\//, "")}`);
  Object.entries(params).forEach(([key, value]) =>
    target.searchParams.set(key, String(value)),
  );
  const proxy = BLUEFY_PROXY_URL.trim();
  return proxy ? `${proxy.replace(/\/+$/, "")}/${target.href}` : target.href;
}

async function request(path, params) {
  let response;
  try {
    response = await fetch(buildRequestUrl(path, params), {
      credentials: "omit",
    });
  } catch {
    throw new Error(
      "Não foi possível conectar ao Bluefy ou ao proxy de CORS. Tente novamente mais tarde.",
    );
  }

  if (!response.ok) {
    throw new Error(
      `A consulta ao Deezer falhou (HTTP ${response.status}). O proxy pode estar indisponível.`,
    );
  }

  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error("O Deezer retornou uma resposta inválida.");
  }

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new Error("O Deezer retornou dados em formato inesperado.");
  }
  if (data.error) {
    throw new Error(
      data.error.message || "O Deezer não conseguiu concluir a consulta.",
    );
  }
  return data;
}

async function requestList(path, params) {
  const result = await request(path, params);
  if (!Array.isArray(result.data))
    throw new Error("O Deezer retornou uma lista inválida.");
  return result.data;
}

export function searchTracks(term) {
  return requestList("search", { q: term, limit: 20 });
}

export function searchArtists(term) {
  return requestList("search/artist", { q: term, limit: 20 });
}

export function searchAlbums(term) {
  return requestList("search/album", { q: term, limit: 20 });
}

export function getArtist(id) {
  return request(`artist/${encodeURIComponent(id)}`);
}

export function getArtistTopTracks(id) {
  return requestList(`artist/${encodeURIComponent(id)}/top`, { limit: 20 });
}

export function getAlbum(id) {
  return request(`album/${encodeURIComponent(id)}`);
}
