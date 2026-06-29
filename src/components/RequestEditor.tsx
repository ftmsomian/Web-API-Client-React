'use client';

import React, { useState } from 'react';
import { HttpMethod, KeyValuePair, RequestTab, ResponseData } from '@/types';
import { validateUrl, buildUrlWithParams, sendRequest, generateId } from '@/utils/request';
import { addToHistory } from '@/utils/storage';
import KeyValueEditor from './KeyValueEditor';
import ResponsePanel from './ResponsePanel';

interface Props {
  tab: RequestTab;
  onChange: (tab: RequestTab) => void;
  dark: boolean;
}

const METHODS: HttpMethod[] = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'];

const METHOD_COLORS: Record<HttpMethod, string> = {
  GET: '#22c55e', POST: '#f59e0b', PUT: '#3b82f6', PATCH: '#8b5cf6',
  DELETE: '#ef4444', HEAD: '#06b6d4', OPTIONS: '#ec4899',
};

export default function RequestEditor({ tab, onChange, dark }: Props) {
  const [activeSection, setActiveSection] = useState<'params' | 'headers' | 'body'>('params');
  const [response, setResponse] = useState<ResponseData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [urlError, setUrlError] = useState<string | null>(null);

  const bg = dark ? '#0f172a' : '#ffffff';
  const panelBg = dark ? '#1f2937' : '#f3f4f6';
  const border = dark ? '#374151' : '#e5e7eb';
  const text = dark ? '#f3f4f6' : '#111827';
  const muted = dark ? '#9ca3af' : '#6b7280';

  const update = (field: keyof RequestTab, value: unknown) => {
    onChange({ ...tab, [field]: value });
  };

  const handleUrlChange = (url: string) => {
    update('url', url);
    if (urlError) setUrlError(null);
    // Sync URL params with the params table
    try {
      const parsed = new URL(url);
      const newParams: KeyValuePair[] = [];
      parsed.searchParams.forEach((value, key) => {
        const existing = tab.params.find(p => p.key === key);
        newParams.push({ id: existing?.id || generateId(), key, value, enabled: true });
      });
      // Keep disabled params
      const disabled = tab.params.filter(p => !p.enabled);
      onChange({ ...tab, url, params: [...newParams, ...disabled] });
    } catch {
      onChange({ ...tab, url });
    }
  };

  const handleParamsChange = (params: KeyValuePair[]) => {
    const base = tab.url.split('?')[0];
    const enabled = params.filter(p => p.enabled && p.key.trim());
    const newUrl = enabled.length > 0 ? buildUrlWithParams(base, enabled) : base;
    onChange({ ...tab, params, url: newUrl });
  };

  const handleSend = async () => {
    const err = validateUrl(tab.url);
    if (err) { setUrlError(err); return; }
    setUrlError(null);
    setLoading(true);
    setError(null);
    setResponse(null);
    try {
      const res = await sendRequest(tab);
      setResponse(res);
      addToHistory({
        id: generateId(),
        method: tab.method,
        url: tab.url,
        status: res.status,
        timestamp: Date.now(),
        request: { method: tab.method, url: tab.url, params: tab.params, headers: tab.headers, body: tab.body, bodyType: tab.bodyType },
      });
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Unknown error';
      setError(
        msg.includes('Failed to fetch') || msg.includes('NetworkError')
          ? 'Network error: Could not connect to the server. Check the URL or CORS settings.'
          : msg
      );
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    onChange({
      ...tab,
      url: '',
      params: [],
      headers: [],
      body: '',
      bodyType: 'raw',
      method: 'GET',
    });
    setResponse(null);
    setError(null);
    setUrlError(null);
  };

  const inputBase: React.CSSProperties = {
    background: dark ? '#111827' : '#fff',
    color: text,
    border: `1px solid ${border}`,
    borderRadius: 6,
    outline: 'none',
    fontSize: 14,
  };

  const sectionTab = (name: 'params' | 'headers' | 'body', label: string) => (
    <button onClick={() => setActiveSection(name)} style={{
      padding: '7px 14px', border: 'none', cursor: 'pointer', fontSize: 13,
      background: activeSection === name ? bg : 'transparent',
      color: activeSection === name ? '#6366f1' : muted,
      borderBottom: activeSection === name ? '2px solid #6366f1' : '2px solid transparent',
      fontWeight: activeSection === name ? 600 : 400,
    }}>{label}</button>
  );

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: bg, padding: 16, gap: 12, overflow: 'auto' }}>
      {/* URL bar */}
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <select
          value={tab.method}
          onChange={e => update('method', e.target.value as HttpMethod)}
          style={{
            ...inputBase, padding: '8px 10px', fontWeight: 700,
            color: METHOD_COLORS[tab.method], cursor: 'pointer', flexShrink: 0,
            appearance: 'none', WebkitAppearance: 'none',
          }}
        >
          {METHODS.map(m => <option key={m} value={m}>{m}</option>)}
        </select>

        <div style={{ flex: 1, position: 'relative' }}>
          <input
            style={{
              ...inputBase, width: '100%', padding: '8px 12px',
              boxSizing: 'border-box',
              borderColor: urlError ? '#ef4444' : (dark ? '#374151' : '#d1d5db'),
            }}
            placeholder="https://api.example.com/v1/endpoint"
            value={tab.url}
            onChange={e => handleUrlChange(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSend()}
          />
          {urlError && (
            <div style={{ position: 'absolute', top: '100%', left: 0, color: '#ef4444', fontSize: 11, marginTop: 2 }}>{urlError}</div>
          )}
        </div>

        <button onClick={handleSend} disabled={loading} style={{
          padding: '8px 20px', border: 'none', borderRadius: 6, cursor: loading ? 'not-allowed' : 'pointer',
          background: loading ? '#4b5563' : '#6366f1', color: '#fff', fontWeight: 700, fontSize: 14, flexShrink: 0,
        }}>
          {loading ? '...' : 'Send'}
        </button>

        <button onClick={handleClear} title="Clear all fields" style={{
          padding: '8px 12px', border: `1px solid ${border}`, borderRadius: 6, cursor: 'pointer',
          background: 'transparent', color: muted, fontSize: 13, flexShrink: 0,
        }}>Clear</button>
      </div>

      {/* Section tabs */}
      <div style={{ background: panelBg, borderRadius: 8, overflow: 'hidden', border: `1px solid ${border}` }}>
        <div style={{ display: 'flex', borderBottom: `1px solid ${border}` }}>
          {sectionTab('params', `Params${tab.params.filter(p => p.enabled && p.key).length ? ` (${tab.params.filter(p => p.enabled && p.key).length})` : ''}`)}
          {sectionTab('headers', `Headers${tab.headers.filter(h => h.enabled && h.key).length ? ` (${tab.headers.filter(h => h.enabled && h.key).length})` : ''}`)}
          {sectionTab('body', 'Body')}
        </div>
        <div style={{ padding: 12 }}>
          {activeSection === 'params' && (
            <KeyValueEditor pairs={tab.params} onChange={handleParamsChange} dark={dark} />
          )}
          {activeSection === 'headers' && (
            <KeyValueEditor pairs={tab.headers} onChange={p => update('headers', p)} dark={dark} />
          )}
          {activeSection === 'body' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', gap: 8 }}>
                {(['raw', 'json'] as const).map(t => (
                  <label key={t} style={{ display: 'flex', alignItems: 'center', gap: 4, cursor: 'pointer', fontSize: 13, color: text }}>
                    <input type="radio" name="bodyType" value={t} checked={tab.bodyType === t}
                      onChange={() => update('bodyType', t)} style={{ accentColor: '#6366f1' }} />
                    {t.toUpperCase()}
                  </label>
                ))}
              </div>
              <textarea
                value={tab.body}
                onChange={e => update('body', e.target.value)}
                placeholder={tab.bodyType === 'json' ? '{\n  "key": "value"\n}' : 'Request body...'}
                style={{
                  ...inputBase, padding: '8px 12px', minHeight: 120, resize: 'vertical',
                  fontFamily: 'monospace', fontSize: 13, lineHeight: 1.5, width: '100%',
                  boxSizing: 'border-box',
                }}
              />
            </div>
          )}
        </div>
      </div>

      {/* Response */}
      <ResponsePanel response={response} error={error} loading={loading} dark={dark} />
    </div>
  );
}
