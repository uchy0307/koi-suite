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
    <article style={{ maxWidth: 820, margin: '0 auto', color: 'var(--text)' }}>
      <div style={{ fontSize: 11, letterSpacing: 1.5, color: 'var(--accent)', fontWeight: 700 }}>
        KOI-000 · INDEX
      </div>
      <h1 style={{ fontSize: 28, margin: '6px 0 10px', color: 'var(--text)', fontWeight: 700 }}>
        恋のためのワーク 200 — 目次
      </h1>
      <p style={{ color: 'var(--text-soft)', marginBottom: 20, fontSize: 14, lineHeight: 1.85 }}>
        全 {appIndex.length - 1} ページ。<strong>出会い → 関係構築 → 葛藤 → 別れ → 再生</strong> の5フェーズで構成しています。
        左の一覧から選ぶか、下のタブで絞り込んでください。
      </p>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 22 }}>
        {['all', ...PHASES].map(p => {
          const on = phase === p;
          return (
            <button key={p} onClick={() => setPhase(p)} style={{
              padding: '7px 14px', fontSize: 12.5, borderRadius: 8,
              border: '1px solid var(--accent)',
              background: on ? 'var(--accent)' : 'var(--accent-soft)',
              color: on ? '#fff' : 'var(--accent)',
              cursor: 'pointer', fontWeight: 700,
            }}>{p === 'all' ? ('すべて (' + (appIndex.length - 1) + ')') : (p + ' (' + groups[p].length + ')')}</button>
          );
        })}
      </div>

      {phasesToShow.map(p => (
        <section key={p} style={{ marginBottom: 32 }}>
          <h2 style={{
            fontSize: 17, marginBottom: 12, paddingBottom: 6,
            borderBottom: '2px solid var(--accent-soft)',
            color: 'var(--accent-strong)', fontWeight: 700,
          }}>
            {p}
            <span style={{ fontSize: 12, color: 'var(--muted)', marginLeft: 8, fontWeight: 400 }}>
              ({groups[p].length}件)
            </span>
          </h2>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {groups[p].map(e => (
              <li key={e.id} style={{
                padding: '10px 14px', marginBottom: 6, background: 'var(--card)',
                borderRadius: 10,
                display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap',
              }}>
                <span style={{
                  color: 'var(--accent)', fontSize: 11.5,
                  fontFamily: 'ui-monospace, monospace', fontWeight: 700,
                }}>
                  {String(e.id).padStart(3, '0')}
                </span>
                <span style={{ flex: 1, fontSize: 14, color: 'var(--text)' }}>
                  {e.rawTitle || e.title}
                </span>
                {e.category && (
                  <span style={{ fontSize: 11, color: 'var(--muted)' }}>
                    {e.category.subject} · {e.category.layer} · {e.category.stance}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </section>
      ))}

      <p style={{
        marginTop: 24, fontSize: 12, color: 'var(--muted)', lineHeight: 1.8,
        padding: '14px 16px', background: 'var(--card)', borderRadius: 10,
      }}>
        各ページの構成: <b>リード文</b> → <b>4階層カテゴリ</b> → <b>6軸レーダー</b> → <b>10問ラリー</b> →
        <b>4部構成の本文</b> → <b>δ分析プロンプト</b> → <b>まとめ</b>。
        プロンプトをコピーすれば、お手元の ChatGPT / Claude / Gemini にそのまま貼って読み解けます。
      </p>
    </article>
  );
}
