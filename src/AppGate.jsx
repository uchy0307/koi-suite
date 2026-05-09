import React, { useState, useEffect } from 'react';
import App from './App.jsx';
import { masterHash, indexHash, pageHashes } from './codeHashes.js';

/**
 * AppGate
 * Three-tier access control:
 *   - Master code  (KOI-MASTER-XXXXXX) -> unlocks ALL 200 pages + index
 *   - Index code   (KOI-INDEX-XXXXXX)  -> unlocks the table of contents only
 *   - Per-page (KOI-NNN-XXXX)          -> unlocks only that page
 * Unlock state is persisted in sessionStorage.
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
  const [info, setInfo] = useState('');

  useEffect(() => { saveUnlocked(unlocked); }, [unlocked]);

  async function tryUnlock() {
    setError(''); setInfo('');
    const c = code.trim();
    if (!c) return;
    const h = await sha256(c);

    if (h === masterHash) {
      setUnlocked(new Set(['*']));
      setInfo('マスターコードを受け取りました。全ページが開きます。');
      setCode('');
      return;
    }
    if (h === indexHash) {
      setUnlocked(prev => new Set([...prev, 'index']));
      setInfo('目次が開きました。');
      setCode('');
      return;
    }
    const idx = pageHashes.indexOf(h);
    if (idx >= 0) {
      const pageNo = idx + 1;
      setUnlocked(prev => new Set([...prev, String(pageNo)]));
      setInfo('KOI-' + String(pageNo).padStart(3, '0') + ' が開きました。');
      setCode('');
      return;
    }
    setError('このコードでは開けないようです。スペルをご確認ください。');
  }

  const hasAny = unlocked.size > 0;
  const isMaster = unlocked.has('*');

  if (hasAny) {
    return (
      <App
        unlocked={unlocked}
        isMaster={isMaster}
        onAddCode={() => { setUnlocked(new Set()); setError(''); setInfo(''); }}
      />
    );
  }

  return (
    <div style={{
      padding: '32px 24px', maxWidth: 460, margin: '0 auto', minHeight: '100vh',
      display: 'flex', flexDirection: 'column', justifyContent: 'center',
    }}>
      <div style={{ fontSize: 12, letterSpacing: 2, color: 'var(--accent)', marginBottom: 6 }}>KOI-SUITE</div>
      <h1 style={{ fontSize: 28, margin: '0 0 10px', fontWeight: 700, color: 'var(--text)' }}>
        恋のためのワーク 200
      </h1>
      <p style={{ color: 'var(--text-soft)', marginBottom: 24, fontSize: 14, lineHeight: 1.8 }}>
        出会い、関係づくり、すれ違い、別れ、そして次の自分へ。<br />
        全 200 ページを、あなたのいまに合わせて読み解くシリーズです。
      </p>

      <label style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 6 }}>アクセスコード</label>
      <input
        value={code}
        onChange={e => setCode(e.target.value)}
        onKeyDown={e => { if (e.key === 'Enter') tryUnlock(); }}
        placeholder="例: KOI-MASTER-XXXXXX / KOI-001-XXXX"
        style={{
          width: '100%', padding: '14px 16px', fontSize: 15, borderRadius: 12,
          border: '1px solid var(--line)', background: '#fff', color: 'var(--text)',
          outline: 'none',
        }}
      />
      <button
        onClick={tryUnlock}
        style={{
          marginTop: 14, padding: '14px 18px', fontSize: 15, borderRadius: 12,
          border: 'none', background: 'var(--accent)', color: '#fff',
          cursor: 'pointer', fontWeight: 600, letterSpacing: 1,
        }}
      >
        開く
      </button>
      {error && <p style={{ color: '#b54a3b', marginTop: 14, fontSize: 13 }}>{error}</p>}
      {info  && <p style={{ color: 'var(--accent-strong)', marginTop: 14, fontSize: 13 }}>{info}</p>}

      <div style={{
        marginTop: 28, padding: '14px 16px', background: 'var(--card)', borderRadius: 12,
        fontSize: 12, lineHeight: 1.8, color: 'var(--text-soft)',
      }}>
        <strong style={{ color: 'var(--accent)' }}>3種類のコード</strong><br />
        ・<b>マスター</b>: 200ページすべてが開きます<br />
        ・<b>個別</b>: そのページだけが開きます<br />
        ・<b>インデックス</b>: 目次だけが見られます
      </div>
      <p style={{ marginTop: 18, fontSize: 11, color: 'var(--muted)', lineHeight: 1.7 }}>
        コードはこのブラウザのセッション内にだけ保持され、サーバーには送信されません。タブを閉じると再びロックに戻ります。
      </p>
    </div>
  );
}
