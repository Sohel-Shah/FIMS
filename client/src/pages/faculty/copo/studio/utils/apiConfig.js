// client/src/pages/faculty/copo/studio/utils/apiConfig.js
// Standardized API endpoint URL resolver for FIMS CO-PO Studio

export const getApiUrl = (endpoint) => {
  // If endpoint is already a full URL, strip port 3001 or 3003
  if (endpoint.startsWith('http://') || endpoint.startsWith('https://')) {
    try {
      const parsed = new URL(endpoint);
      return parsed.pathname + parsed.search;
    } catch {
      // ignore
    }
  }
  return endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
};

export const fetchApi = async (url, options = {}) => {
  const targetUrl = getApiUrl(url);
  const token = localStorage.getItem('app_token') || '';
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  try {
    const res = await fetch(targetUrl, {
      ...options,
      headers
    });
    return res;
  } catch (err) {
    console.warn(`API call failed for ${targetUrl}:`, err);
    throw err;
  }
};
