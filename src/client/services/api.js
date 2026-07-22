const API_BASE = '/api';

export const getAuthToken = () => localStorage.getItem('handylink_token');
export const setAuthToken = (token) => localStorage.setItem('handylink_token', token);
export const removeAuthToken = () => localStorage.removeItem('handylink_token');

export const apiFetch = async (endpoint, options = {}) => {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Something went wrong');
  }

  return data;
};
