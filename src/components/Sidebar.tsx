'use client';

import React, { useRef, useState } from 'react';
import { Collection, HistoryItem, RequestTab } from '@/types';
import { exportCollection, importCollection } from '@/utils/storage';
import { generateId } from '@/utils/request';

interface Props {
  collections: Collection[];
  history: HistoryItem[];
  dark: boolean;
  onLoadRequest: (req: Omit<RequestTab, 'id' | 'name'>) => void;
  onCollectionsChange: (c: Collection[]) => void;
  currentTab: RequestTab;
}

export default function Sidebar({ collections, history, dark, onLoadRequest, onCollectionsChange, currentTab }: Props) {
  const [view, setView] = useState<'collections' | 'history'>('collections');
  const [expandedCols, setExpandedCols] = useState<Set<string>>(new Set());
  const [newColName, setNewColName] = useState('');
  const [savingTo, setSavingTo] = useState<string | null>(null);
  const [reqName, setReqName] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const bg = dark ? '#1f2937' : '#f3f4f6';
  const border = dark ? '#374151' : '#e5e7eb';
  const text = dark ? '#f3f4f6' : '#111827';
  const muted = dark ? '#9ca3af' : '#6b7280';
  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '5px 8px', border: `1px solid ${border}`,
    borderRadius: 4, background: dark ? '#111827' : '#fff',
    color: text, fontSize: 12, outline: 'none', boxSizing: 'border-box',
  };

  const addCollection = () => {
    const name = newColName.trim();
    if (!name) return;
    onCollectionsChange([...collections, { id: generateId(), name, requests: [] }]);
    setNewColName('');
  };

  const deleteCollection = (id: string) => {
    onCollectionsChange(collections.filter(c => c.id !== id));
  };

  const saveRequest = (colId: string) => {
    const name = reqName.trim();
    if (!name) return;
    const newReq = {
      id: generateId(), name,
      method: currentTab.method, url: currentTab.url,
      params: currentTab.params, headers: currentTab.headers,
      body: currentTab.body, bodyType: currentTab.bodyType,
    };
    onCollectionsChange(collections.map(c =>
      c.id === colId ? { ...c, requests: [...c.requests, newReq] } : c
    ));
    setSavingTo(null);
    setReqName('');
  };

  const deleteRequest = (colId: string, reqId: string) => {
    onCollectionsChange(collections.map(c =>
      c.id === colId ? { ...c, requests: c.requests.filter(r => r.id !== reqId) } : c
    ));
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const col = await importCollection(file);
      col.id = generateId();
      onCollectionsChange([...collections, col]);
    } catch (err) {
      alert((err as Error).message);
    }
    e.target.value = '';
  };

  const methodColor = (m: string) => {
    const map: Record<string, string> = { GET: '#22c55e', POST: '#f59e0b', PUT: '#3b82f6', PATCH: '#8b5cf6', DELETE: '#ef4444' };
    return map[m] || '#6b7280';
  };

  return (
    <div style={{
      width: 240, minWidth: 200, background: bg, borderRight: `1px solid ${border}`,
      display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden',
    }}>
      {/* Tab switcher */}
      <div style={{ display: 'flex', borderBottom: `1px solid ${border}` }}>
        {(['collections', 'history'] as const).map(v => (
          <button key={v} onClick={() => setView(v)} style={{
            flex: 1, padding: '10px 4px', border: 'none', cursor: 'pointer', fontSize: 12, fontWeight: 600,
            background: view === v ? (dark ? '#111827' : '#fff') : 'transparent',
            color: view === v ? '#6366f1' : muted,
            borderBottom: view === v ? '2px solid #6366f1' : '2px solid transparent',
          }}>
            {v === 'collections' ? '📁 Collections' : '🕐 History'}
          </button>
        ))}
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: 10 }}>
        {view === 'collections' ? (
          <>
            {/* Add collection */}
            <div style={{ display: 'flex', gap: 4, marginBottom: 10 }}>
              <input style={inputStyle} placeholder="Collection name" value={newColName}
                onChange={e => setNewColName(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addCollection()} />
              <button onClick={addCollection} style={{
                padding: '4px 8px', border: 'none', borderRadius: 4,
                background: '#6366f1', color: '#fff', cursor: 'pointer', fontSize: 13, flexShrink: 0,
              }}>+</button>
            </div>

            {/* Import */}
            <button onClick={() => fileRef.current?.click()} style={{
              width: '100%', padding: '5px', border: `1px dashed ${border}`, borderRadius: 4,
              background: 'transparent', color: muted, cursor: 'pointer', fontSize: 12, marginBottom: 10,
            }}>⬆ Import JSON</button>
            <input ref={fileRef} type="file" accept=".json" style={{ display: 'none' }} onChange={handleImport} />

            {/* Collections list */}
            {collections.map(col => (
              <div key={col.id} style={{ marginBottom: 8 }}>
                <div style={{
                  display: 'flex', alignItems: 'center', gap: 4, padding: '5px 6px',
                  borderRadius: 4, cursor: 'pointer',
                  background: dark ? '#111827' : '#e5e7eb',
                }}
                  onClick={() => setExpandedCols(prev => {
                    const s = new Set(prev);
                    s.has(col.id) ? s.delete(col.id) : s.add(col.id);
                    return s;
                  })}
                >
                  <span style={{ fontSize: 11 }}>{expandedCols.has(col.id) ? '▼' : '▶'}</span>
                  <span style={{ flex: 1, fontSize: 13, fontWeight: 600, color: text, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{col.name}</span>
                  <button onClick={e => { e.stopPropagation(); exportCollection(col); }} title="Export" style={{ border: 'none', background: 'transparent', color: muted, cursor: 'pointer', fontSize: 13, padding: '0 2px' }}>⬇</button>
                  <button onClick={e => { e.stopPropagation(); setSavingTo(savingTo === col.id ? null : col.id); setReqName(''); }} title="Save current request" style={{ border: 'none', background: 'transparent', color: '#6366f1', cursor: 'pointer', fontSize: 13, padding: '0 2px' }}>💾</button>
                  <button onClick={e => { e.stopPropagation(); if (confirm('Delete collection?')) deleteCollection(col.id); }} title="Delete" style={{ border: 'none', background: 'transparent', color: '#ef4444', cursor: 'pointer', fontSize: 13, padding: '0 2px' }}>🗑</button>
                </div>

                {savingTo === col.id && (
                  <div style={{ display: 'flex', gap: 4, padding: '4px 6px' }}>
                    <input style={inputStyle} placeholder="Request name" value={reqName}
                      onChange={e => setReqName(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && saveRequest(col.id)} autoFocus />
                    <button onClick={() => saveRequest(col.id)} style={{ padding: '3px 8px', border: 'none', borderRadius: 4, background: '#22c55e', color: '#fff', cursor: 'pointer', fontSize: 12, flexShrink: 0 }}>Save</button>
                  </div>
                )}

                {expandedCols.has(col.id) && col.requests.map(req => (
                  <div key={req.id} style={{
                    display: 'flex', gap: 4, alignItems: 'center', padding: '4px 6px 4px 20px',
                    cursor: 'pointer', borderRadius: 4,
                  }}
                    onClick={() => onLoadRequest({ method: req.method, url: req.url, params: req.params, headers: req.headers, body: req.body, bodyType: req.bodyType })}
                  >
                    <span style={{ fontSize: 10, fontWeight: 700, color: methodColor(req.method), minWidth: 36 }}>{req.method}</span>
                    <span style={{ flex: 1, fontSize: 12, color: text, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{req.name}</span>
                    <button onClick={e => { e.stopPropagation(); deleteRequest(col.id, req.id); }} style={{ border: 'none', background: 'transparent', color: '#ef4444', cursor: 'pointer', fontSize: 12, padding: 0 }}>×</button>
                  </div>
                ))}
              </div>
            ))}

            {collections.length === 0 && (
              <div style={{ textAlign: 'center', color: muted, fontSize: 12, padding: '20px 0' }}>No collections yet</div>
            )}
          </>
        ) : (
          <>
            {history.map(item => (
              <div key={item.id} style={{
                padding: '6px 8px', marginBottom: 4, borderRadius: 4,
                background: dark ? '#111827' : '#e5e7eb', cursor: 'pointer',
              }}
                onClick={() => onLoadRequest(item.request)}
              >
                <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginBottom: 2 }}>
                  <span style={{ fontSize: 10, fontWeight: 700, color: methodColor(item.method) }}>{item.method}</span>
                  <span style={{
                    fontSize: 10, fontWeight: 600,
                    color: item.status >= 200 && item.status < 300 ? '#22c55e' : '#ef4444',
                  }}>{item.status}</span>
                </div>
                <div style={{ fontSize: 11, color: muted, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.url}</div>
                <div style={{ fontSize: 10, color: muted, marginTop: 2 }}>{new Date(item.timestamp).toLocaleString()}</div>
              </div>
            ))}
            {history.length === 0 && (
              <div style={{ textAlign: 'center', color: muted, fontSize: 12, padding: '20px 0' }}>No history yet</div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
