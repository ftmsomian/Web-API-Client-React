'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Collection, HttpMethod, RequestTab } from '@/types';
import { generateId } from '@/utils/request';
import { getCollections, getDarkMode, getHistory, saveCollections, saveDarkMode } from '@/utils/storage';
import RequestEditor from '@/components/RequestEditor';
import Sidebar from '@/components/Sidebar';
import { HistoryItem } from '@/types';

function makeEmptyTab(name = 'New Tab'): RequestTab {
  return {
    id: generateId(), name,
    method: 'GET', url: '', params: [], headers: [], body: '', bodyType: 'raw',
  };
}

export default function Home() {
  const [dark, setDark] = useState(true);
  const [tabs, setTabs] = useState<RequestTab[]>([makeEmptyTab('Tab 1')]);
  const [activeTab, setActiveTab] = useState(0);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [editingTabId, setEditingTabId] = useState<string | null>(null);
  const [editingTabName, setEditingTabName] = useState('');
  const historyTimer = useRef<ReturnType<typeof setInterval>>();

  useEffect(() => {
    setDark(getDarkMode());
    setCollections(getCollections());
    setHistory(getHistory());
    // Poll history every 2s to reflect new entries
    historyTimer.current = setInterval(() => setHistory(getHistory()), 2000);
    return () => clearInterval(historyTimer.current);
  }, []);

  const toggleDark = () => {
    setDark(d => { saveDarkMode(!d); return !d; });
  };

  const handleCollectionsChange = (c: Collection[]) => {
    setCollections(c);
    saveCollections(c);
  };

  const addTab = () => {
    const newTab = makeEmptyTab(`Tab ${tabs.length + 1}`);
    setTabs(t => [...t, newTab]);
    setActiveTab(tabs.length);
  };

  const closeTab = (idx: number) => {
    if (tabs.length === 1) { setTabs([makeEmptyTab('Tab 1')]); setActiveTab(0); return; }
    setTabs(t => t.filter((_, i) => i !== idx));
    setActiveTab(i => Math.max(0, i >= idx ? i - 1 : i));
  };

  const updateTab = (tab: RequestTab) => {
    setTabs(t => t.map(existing => existing.id === tab.id ? tab : existing));
  };

  const loadRequest = (req: Omit<RequestTab, 'id' | 'name'>) => {
    const current = tabs[activeTab];
    updateTab({ ...current, ...req });
  };

  const startEditTabName = (tab: RequestTab) => {
    setEditingTabId(tab.id);
    setEditingTabName(tab.name);
  };

  const commitTabName = () => {
    if (editingTabId && editingTabName.trim()) {
      setTabs(t => t.map(tab => tab.id === editingTabId ? { ...tab, name: editingTabName.trim() } : tab));
    }
    setEditingTabId(null);
  };

  const bg = dark ? '#0f172a' : '#f8fafc';
  const headerBg = dark ? '#1e293b' : '#fff';
  const border = dark ? '#334155' : '#e2e8f0';
  const text = dark ? '#f1f5f9' : '#0f172a';
  const muted = dark ? '#94a3b8' : '#64748b';
  const tabBg = (active: boolean) => active ? (dark ? '#0f172a' : '#fff') : (dark ? '#1e293b' : '#f1f5f9');

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', background: bg, color: text, fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 12, padding: '0 16px',
        height: 48, background: headerBg, borderBottom: `1px solid ${border}`,
        flexShrink: 0,
      }}>
        <button onClick={() => setSidebarOpen(s => !s)} style={{
          border: 'none', background: 'transparent', color: muted, cursor: 'pointer', fontSize: 18, lineHeight: 1,
        }} title="Toggle sidebar">☰</button>
        <span style={{ fontWeight: 800, fontSize: 16, letterSpacing: '-0.5px', color: text }}>
          <span style={{ color: '#6366f1' }}>API</span> Client
        </span>
        <div style={{ flex: 1 }} />
        <button onClick={toggleDark} title="Toggle dark/light mode" style={{
          border: `1px solid ${border}`, borderRadius: 6, padding: '4px 10px',
          background: 'transparent', color: muted, cursor: 'pointer', fontSize: 14,
        }}>
          {dark ? '☀ Light' : '🌙 Dark'}
        </button>
      </div>

      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {/* Sidebar */}
        {sidebarOpen && (
          <Sidebar
            collections={collections}
            history={history}
            dark={dark}
            onLoadRequest={loadRequest}
            onCollectionsChange={handleCollectionsChange}
            currentTab={tabs[activeTab]}
          />
        )}

        {/* Main area */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {/* Tabs bar */}
          <div style={{
            display: 'flex', alignItems: 'center', borderBottom: `1px solid ${border}`,
            background: headerBg, overflowX: 'auto', flexShrink: 0,
          }}>
            {tabs.map((tab, i) => (
              <div key={tab.id} style={{
                display: 'flex', alignItems: 'center', gap: 4,
                padding: '0 4px 0 12px', height: 40, cursor: 'pointer',
                background: tabBg(i === activeTab),
                borderRight: `1px solid ${border}`,
                borderBottom: i === activeTab ? `2px solid #6366f1` : '2px solid transparent',
                flexShrink: 0, minWidth: 100, maxWidth: 180,
              }}
                onClick={() => setActiveTab(i)}
              >
                {editingTabId === tab.id ? (
                  <input
                    autoFocus
                    value={editingTabName}
                    onChange={e => setEditingTabName(e.target.value)}
                    onBlur={commitTabName}
                    onKeyDown={e => { if (e.key === 'Enter') commitTabName(); if (e.key === 'Escape') setEditingTabId(null); }}
                    style={{
                      flex: 1, border: 'none', outline: 'none', background: 'transparent',
                      color: text, fontSize: 13, minWidth: 0,
                    }}
                    onClick={e => e.stopPropagation()}
                  />
                ) : (
                  <span
                    onDoubleClick={e => { e.stopPropagation(); startEditTabName(tab); }}
                    style={{ flex: 1, fontSize: 13, color: i === activeTab ? text : muted, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                    title="Double-click to rename"
                  >{tab.name}</span>
                )}
                <button
                  onClick={e => { e.stopPropagation(); closeTab(i); }}
                  style={{ border: 'none', background: 'transparent', color: muted, cursor: 'pointer', fontSize: 16, padding: '0 2px', lineHeight: 1, flexShrink: 0 }}
                >×</button>
              </div>
            ))}
            <button onClick={addTab} style={{
              height: 40, padding: '0 14px', border: 'none', background: 'transparent',
              color: muted, cursor: 'pointer', fontSize: 20, lineHeight: 1, flexShrink: 0,
            }} title="New tab">+</button>
          </div>

          {/* Active tab content */}
          {tabs[activeTab] && (
            <RequestEditor
              key={tabs[activeTab].id}
              tab={tabs[activeTab]}
              onChange={updateTab}
              dark={dark}
            />
          )}
        </div>
      </div>
    </div>
  );
}
