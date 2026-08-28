
const DEFAULT_API_URL = "http://localhost:5000/api";



export const BASE_URL = import.meta.env.VITE_API_URL || DEFAULT_API_URL;

if (!import.meta.env.VITE_API_URL) {
  console.warn(
    `VITE_API_URL is not set (check that a ".env" file exists next to package.json ` +
      `with VITE_API_URL=http://localhost:5000/api, then restart "npm run dev"). ` +
      `Falling back to ${DEFAULT_API_URL} for now.`
  );
}


export const SERVER_URL = BASE_URL.replace(/\/api\/?$/, "");

export function getImageUrl(imageUrl) {
  if (!imageUrl) return null;

  if (imageUrl.startsWith("http")) {
    return imageUrl;
  }

  if (!imageUrl.startsWith("/")) {
    imageUrl = "/" + imageUrl;
  }

  return `${SERVER_URL}${imageUrl}`;
}

// Wraps fetch() so every API call handles JSON parsing and errors the same way.
async function request(path, options = {}) {
  let response;

  try {
    response = await fetch(`${BASE_URL}${path}`, {
      ...options,
      headers: {
       
        ...(options.body && !(options.body instanceof FormData)
          ? { "Content-Type": "application/json" }
          : {}),
        ...options.headers,
      },
    });
  } catch (networkError) {
  
    throw new Error(
      "Could not reach the server. Please make sure the backend is running on http://localhost:5000."
    );
  }


  let data = null;
  const contentType = response.headers.get("content-type") || "";

  if (contentType.includes("application/json")) {
    data = await response.json().catch(() => null);
  }

  if (!response.ok) {
    const message = data?.message || `Request failed (${response.status})`;
    throw new Error(message);
  }

  return data;
}

export const api = {
  get: (path) => request(path),

  post: (path, body) =>
    request(path, {
      method: "POST",
      body: body instanceof FormData ? body : JSON.stringify(body),
    }),

  put: (path, body) =>
    request(path, {
      method: "PUT",
      body: JSON.stringify(body),
    }),

  patch: (path, body) =>
    request(path, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),

  delete: (path) => request(path, { method: "DELETE" }),
};