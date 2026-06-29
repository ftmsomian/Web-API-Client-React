'use client';

import React from 'react';
import { KeyValuePair } from '@/types';
import { generateId } from '@/utils/request';

interface Props {
  pairs: KeyValuePair[];
  onChange: (pairs: KeyValuePair[]) => void;
  dark: boolean;
}

export default function KeyValueEditor({ pairs, onChange, dark }: Props) {
  const add = () => {
    onChange([...pairs, { id: generateId(), key: '', value: '', enabled: true }]);
  };

  const remove = (id: string) => {
    onChange(pairs.filter(p => p.id !== id));
  };

  const update = (id: string, field: keyof KeyValuePair, value: string | boolean) => {
    onChange(pairs.map(p => p.id === id ? { ...p, [field]: value } : p));
  };

  const inputStyle: React.CSSProperties = {
    flex: 1,
    padding: '6px 8px',
    border: `1px solid ${dark ? '#374151' : '#d1d5db'}`,
    borderRadius: 4,
    background: dark ? '#111827' : '#fff',
    color: dark ? '#f3f4f6' : '#111827',
    fontSize: 13,
    outline: 'none',
    minWidth: 0,
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {pairs.map(pair => (
        <div key={pair.id} style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <input
            type="checkbox"
            checked={pair.enabled}
            onChange={e => update(pair.id, 'enabled', e.target.checked)}
            style={{ accentColor: '#6366f1', cursor: 'pointer', flexShrink: 0 }}
          />
          <input
            style={inputStyle}
            placeholder="Key"
            value={pair.key}
            onChange={e => update(pair.id, 'key', e.target.value)}
          />
          <input
            style={inputStyle}
            placeholder="Value"
            value={pair.value}
            onChange={e => update(pair.id, 'value', e.target.value)}
          />
          <button
            onClick={() => remove(pair.id)}
            title="Remove"
            style={{
              padding: '4px 8px',
              border: 'none',
              borderRadius: 4,
              background: dark ? '#374151' : '#fee2e2',
              color: dark ? '#f87171' : '#dc2626',
              cursor: 'pointer',
              fontSize: 16,
              flexShrink: 0,
              lineHeight: 1,
            }}
          >×</button>
        </div>
      ))}
      <button
        onClick={add}
        style={{
          alignSelf: 'flex-start',
          padding: '5px 14px',
          border: `1px dashed ${dark ? '#4b5563' : '#9ca3af'}`,
          borderRadius: 4,
          background: 'transparent',
          color: dark ? '#9ca3af' : '#6b7280',
          cursor: 'pointer',
          fontSize: 13,
          marginTop: 2,
        }}
      >+ Add</button>
    </div>
  );
}
