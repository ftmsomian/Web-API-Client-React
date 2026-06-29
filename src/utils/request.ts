import { RequestTab, ResponseData } from '@/types';

export function validateUrl(url: string): string | null {
  if (!url.trim()) return 'URL cannot be empty';
  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    return 'URL must start with http:// or https://';
  }
  try {
    new URL(url);
    return null;
  } catch {
    return 'Invalid URL format';
  }
}

export function buildUrlWithParams(baseUrl: string, params: RequestTab['params']): string {
  const enabledParams = params.filter(p => p.enabled && p.key.trim());
  if (!enabledParams.length) return baseUrl;

  try {
    const url = new URL(baseUrl);
    enabledParams.forEach(p => {
      url.searchParams.set(p.key, p.value);
    });
    return url.toString();
  } catch {
    return baseUrl;
  }
}

export async function sendRequest(tab: RequestTab): Promise<ResponseData> {
  const finalUrl = buildUrlWithParams(tab.url, tab.params);

  const headers: Record<string, string> = {};
  tab.headers.filter(h => h.enabled && h.key.trim()).forEach(h => {
    headers[h.key] = h.value;
  });

  const hasBody = ['POST', 'PUT', 'PATCH'].includes(tab.method);
  if (hasBody && tab.body && !headers['Content-Type']) {
    headers['Content-Type'] = tab.bodyType === 'json' ? 'application/json' : 'text/plain';
  }

  const options: RequestInit = {
    method: tab.method,
    headers,
  };

  if (hasBody && tab.body.trim()) {
    options.body = tab.body;
  }

  const start = Date.now();
  const response = await fetch(finalUrl, options);
  const time = Date.now() - start;

  const responseHeaders: Record<string, string> = {};
  response.headers.forEach((value, key) => {
    responseHeaders[key] = value;
  });

  const responseBody = await response.text();
  const size = new TextEncoder().encode(responseBody).length;

  return {
    status: response.status,
    statusText: response.statusText,
    headers: responseHeaders,
    body: responseBody,
    time,
    size,
  };
}

export function getStatusColor(status: number): string {
  if (status >= 200 && status < 300) return '#22c55e';
  if (status >= 300 && status < 400) return '#f59e0b';
  if (status >= 400 && status < 500) return '#ef4444';
  if (status >= 500) return '#dc2626';
  return '#6b7280';
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function tryFormatJson(text: string): string {
  try {
    return JSON.stringify(JSON.parse(text), null, 2);
  } catch {
    return text;
  }
}

export function generateId(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}
