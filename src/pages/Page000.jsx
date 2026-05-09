import React, { useMemo, useState } from 'react';
import { appIndex } from '../appIndex.js';

const PHASES = ['出会い', '関係構築', '葛藤', '別れ', '再生'];

export default function Page000() {
  const [phase, setPhase] = useState('all');

  const groups = useMemo(() => {
    const items = appIndex.filter(e => e.id !== 0);
    const byPhase = {};
    for (const p of PHASES) byPhase[p] = [];
    for (const e of items) {
      const p = e.category && e.category.phase;
      if (byPhase[p]) byPhase[p].push(e);
    }
    return byPhase;
  }, []);

  const phasesToShow = phase === 'all' ? PHASES : [phase];

  return (
    <article style={{ maxWidth: 820, margin: '0 auto' }}>
      <h1 style={{ fontSize: 28, marginBottom: 8 }}>KOI 恋愛インデックス</h1>
      <p style={{ opacity: 0.7, marginBottom: 16, fontSize: 13, lineHeight: 1.7 }}>
        全 {appIndex.length - 1} ページ。出会い → 関係構築 → 葛藤 → 別れ → 再生 の5フェーズで構成。
        左の一覧から選択するか、下のフェーズタブから絞り込んでください。
      </p>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 18 }}>
        {['all', ...PHASES].map(p => (
          <button key={p} onClick={() => setPhase(p)} style={{
            padding: '6px 12px', fontSize: 13, borderRadius: 6,
            border: '1px solid #334155',
            background: phase === p ? '#3b82f6' : '#0f172a',
            color: '#e2e8f0', cursor: 'pointer',
          }}>{p === 'all' ? ('すべて (' + (appIndex.length - 1) + ')') : (p + ' (' + groups[p].length + ')')}</button>
        ))}
      </div>

      {phasesToShow.map(p => (
        <section key={p} style={{ marginBottom: 28 }}>
          <h2 style={{ fontSize: 18, marginBottom: 10, paddingBottom: 6, borderBottom: '1px solid #1e293b' }}>
            {p} <span style={{ fontSize: 12, opacity: 0.5 }}>({groups[p].length})</span>
          </h2>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {groups[p].map(e => (
              <li key={e.id} style={{
                padding: '8px 10px', marginBottom: 4, background: '#0b1220',
                border: '1px solid #1e293b', borderRadius: 6,
                display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap',
              }}>
                <span style={{ opacity: 0.5, fontSize: 12, fontFamily: 'ui-monospace, monospace' }}>
                  {String(e.id).padStart(3, '0')}
                </span>
                <span style={{ flex: 1, fontSize: 14 }}>{e.rawTitle || e.title}</span>
                {e.category && (
                  <span style={{ fontSize: 11, opacity: 0.6 }}>
                    {e.category.subject} · {e.category.layer} · {e.category.stance}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </section>
      ))}

      <p style={{ marginTop: 24, fontSize: 12, opacity: 0.5, lineHeight: 1.7 }}>
        各ページには、リード文 / 4階層カテゴリ / 6軸レーダーチャート / 10問ラリー / 4部構成本文 / δ分析プロンプト / まとめ が含まれます。
      </p>
    </article>
  );
}
