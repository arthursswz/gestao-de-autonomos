const API_URL = import.meta.env.VITE_API_URL || '/api';
const TOKEN_KEY = 'gestao-autonomos-admin-token';

export const authSession = {
  getToken: () => localStorage.getItem(TOKEN_KEY),
  setToken: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

export async function apiRequest(path, options = {}) {
  const token = authSession.getToken();
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...options.headers },
    ...(options.body ? { body: JSON.stringify(options.body) } : {}),
  });
  if (response.status === 204) return null;
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error?.message || 'Não foi possível comunicar com o servidor.');
  return result.data;
}

export const authService = {
  login: async (credentials) => {
    const result = await apiRequest('/auth/login', { method: 'POST', body: credentials });
    authSession.setToken(result.token);
    return result;
  },
};
