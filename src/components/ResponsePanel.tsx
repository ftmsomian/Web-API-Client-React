'use client';

import React, { useState } from 'react';
import { ResponseData } from '@/types';
import { getStatusColor, formatBytes, tryFormatJson } from '@/utils/request';

interface Props {
  response: ResponseData | null;
  error: string | null;
  loading: boolean;
  dark: boolean;
}

export default function ResponsePanel({ response, error, loading, dark }: Props) {
  const [tab, setTab] = useState<'body' | 'headers'>('body');

  const bg = dark ? '#111827' : '#f9fafb';
  const border = dark ? '#374151' : '#e5e7eb';
  const text = dark ? '#f3f4f6' : '#111827';
  const muted = dark ? '#9ca3af' : '#6b7280';

  if (loading) {
    return (
      <div style={{ background: bg, border: `1px solid ${border}`, borderRadius: 8, padding: 24, textAlign: 'center', color: muted }}>
        <div style={{ fontSize: 24, marginBottom: 8 }}>⏳</div>
        <div style={{ fontSize: 14 }}>Sending request...</div>
        <div style={{
          margin: '12px auto 0',
          width: 120,
          height: 4,
          background: dark ? '#374151' : '#e5e7eb',
          borderRadius: 2,
          overflow: 'hidden',
        }}>
          <div style={{
            height: '100%',
            width: '40%',
            background: '#6366f1',
            borderRadius: 2,
            animation: 'slide 1s ease-in-out infinite',
          }} />
        </div>
        <style>{`@keyframes slide { 0%{transform:translateX(-100%)} 100%{transform:translateX(350%)} }`}</style>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ background: dark ? '#1f1218' : '#fff1f2', border: `1px solid ${dark ? '#7f1d1d' : '#fecaca'}`, borderRadius: 8, padding: 16 }}>
        <div style={{ color: '#ef4444', fontWeight: 600, marginBottom: 4, fontSize: 14 }}>⚠ Request Failed</div>
        <div style={{ color: dark ? '#fca5a5' : '#b91c1c', fontSize: 13, wordBreak: 'break-word' }}>{error}</div>
      </div>
    );
  }

  if (!response) {
    return (
      <div style={{ background: bg, border: `1px solid ${border}`, borderRadius: 8, padding: 32, textAlign: 'center', color: muted }}>
        <div style={{ fontSize: 32, marginBottom: 8 }}>📡</div>
        <div style={{ fontSize: 14 }}>Send a request to see the response here</div>
      </div>
    );
  }

  const statusColor = getStatusColor(response.status);
  const formattedBody = tryFormatJson(response.body);

  return (
    <div style={{ background: bg, border: `1px solid ${border}`, borderRadius: 8, overflow: 'hidden' }}>
      {/* Status bar */}
      <div style={{
        display: 'flex', gap: 16, padding: '10px 16px',
        background: dark ? '#1f2937' : '#f3f4f6',
        borderBottom: `1px solid ${border}`,
        flexWrap: 'wrap',
      }}>
        <span style={{ fontWeight: 700, color: statusColor, fontSize: 14 }}>
          {response.status} {response.statusText}
        </span>
        <span style={{ color: muted, fontSize: 13 }}>⏱ {response.time}ms</span>
        <span style={{ color: muted, fontSize: 13 }}>📦 {formatBytes(response.size)}</span>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', borderBottom: `1px solid ${border}` }}>
        {(['body', 'headers'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)} style={{
            padding: '8px 16px', border: 'none', cursor: 'pointer', fontSize: 13,
            background: tab === t ? (dark ? '#111827' : '#fff') : 'transparent',
            color: tab === t ? '#6366f1' : muted,
            borderBottom: tab === t ? '2px solid #6366f1' : '2px solid transparent',
            fontWeight: tab === t ? 600 : 400,
          }}>
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {/* Content */}
      <div style={{ padding: 12 }}>
        {tab === 'body' ? (
          <pre style={{
            margin: 0, fontSize: 12, lineHeight: 1.6,
            color: text, whiteSpace: 'pre-wrap', wordBreak: 'break-word',
            maxHeight: 320, overflowY: 'auto', fontFamily: 'monospace',
          }}>
            {formattedBody || '(empty response)'}
          </pre>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, maxHeight: 320, overflowY: 'auto' }}>
            {Object.entries(response.headers).map(([key, val]) => (
              <div key={key} style={{ display: 'flex', gap: 8, fontSize: 12 }}>
                <span style={{ color: '#6366f1', fontWeight: 600, minWidth: 140, flexShrink: 0 }}>{key}</span>
                <span style={{ color: text, wordBreak: 'break-all' }}>{val}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
