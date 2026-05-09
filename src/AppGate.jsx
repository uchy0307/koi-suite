import React, { useState, useEffect } from 'react';
import App from './App.jsx';
import { masterHash, indexHash, pageHashes } from './codeHashes.js';

/**
 * AppGate
 * Two-tier access control:
 *   - Master code (KOI-MASTER-XXXXXX) -> unlocks ALL 200 pages + index
 *   - Index code  (KOI-INDEX-XXXXXX)  -> unlocks the table of contents only
 *   - Per-page code (KOI-NNN-XXXX)    -> unlocks only that page
 * Unlock state is persisted in sessionStorage as a Set of "*", "index", or page numbers.
 */

const STORAGE_KEY = 'KOI_UNLOCKED_V2';

async function sha256(text) {
  const buf = new TextEncoder().encode(text);
  const hash = await crypto.subtle.digest('SHA-256', buf);
  return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join('');
}

function loadUnlocked() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return new Set();
    return new Set(JSON.parse(raw));
  } catch (_) {
    return new Set();
  }
}
function saveUnlocked(set) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify([...set]));
  } catch (_) { /* ignore */ }
}

export default function AppGate() {
  const [unlocked, setUnlocked] = useState(() => loadUnlocked());
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [info,  setInfo]  = useState('');

  useEffect(() => { saveUnlocked(unlocked); }, [unlocked]);

  async function tryUnlock() {
    setError(''); setInfo('');
    const c = code.trim();
    if (!c) return;
    const h = await sha256(c);

    if (h === masterHash) {
      setUnlocked(new Set(['*']));
      setInfo('マスターコード受理: 全ページ解錠');
      setCode('');
      return;
    }
    if (h === indexHash) {
      setUnlocked(prev => new Set([...prev, 'index']));
      setInfo('インデックス解錠: 目次のみ閲覧可');
      setCode('');
      return;
    }
    const idx = pageHashes.indexOf(h);
    if (idx >= 0) {
      const pageNo = idx + 1;
      setUnlocked(prev => new Set([...prev, String(pageNo)]));
      setInfo('ページ KOI-' + String(pageNo).padStart(3, '0') + ' を解錠しました');
      setCode('');
      return;
    }
    setError('コードが一致しません');
  }

  const hasAny = unlocked.size > 0;
  const isMaster = unlocked.has('*');

  if (hasAny) {
    return (
      <App
        unlocked={unlocked}
        isMaster={isMaster}
        onAddCode={() => setUnlocked(new Set())}
      />
    );
  }

  return (
    <div style={{
      padding: 32, maxWidth: 480, margin: '0 auto', minHeight: '100vh',
      display: 'flex', flexDirection: 'column', justifyContent: 'center',
    }}>
      <h1 style={{ fontSize: 26, marginBottom: 8 }}>koi-suite</h1>
      <p style={{ opacity: 0.65, marginBottom: 20, fontSize: 13, lineHeight: 1.7 }}>
        恋愛シリーズ 200ページ。<br />
        マスターコード(全解錠) / 個別コード(対象ページのみ) / インデックスコード(目次のみ) のいずれかをご入力ください。
      </p>
      <input
        value={code}
        onChange={e => setCode(e.target.value)}
        onKeyDown={e => { if (e.key === 'Enter') tryUnlock(); }}
        placeholder="例: KOI-MASTER-XXXXXX / KOI-001-XXXX"
        style={{
          width: '100%', padding: 12, fontSize: 16, borderRadius: 8,
          border: '1px solid #334155', background: '#1e293b', color: '#e2e8f0',
          boxSizing: 'border-box',
        }}
      />
      <button
        onClick={tryUnlock}
        style={{
          marginTop: 12, padding: '12px 16px', fontSize: 16, borderRadius: 8,
          border: 0, background: '#3b82f6', color: '#fff', cursor: 'pointer', fontWeight: 600,
        }}
      >
        Unlock
      </button>
      {error && <p style={{ color: '#f87171', marginTop: 12, fontSize: 13 }}>{error}</p>}
      {info  && <p style={{ color: '#34d399', marginTop: 12, fontSize: 13 }}>{info}</p>}
      <p style={{ marginTop: 28, fontSize: 11, opacity: 0.45, lineHeight: 1.6 }}>
        コードはセッションストレージにのみ保持され、サーバーには送信されません。
        ブラウザを閉じるとロックに戻ります。
      </p>
    </div>
  );
}
