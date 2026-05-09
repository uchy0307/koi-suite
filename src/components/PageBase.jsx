import React, { useState } from 'react';

/**
 * PageBase — data-driven page template (light/warm theme, mirroring toi-suite UI).
 * Renders title, lead, 4-tier category chips, 6-axis radar (SVG), 10-question rally,
 * sections (paragraphs + bullets), δ analysis prompt block (copy-to-clipboard),
 * conclusion, tags.
 */

function Radar({ axes, values, size = 300 }) {
  const N = axes.length;
  const cx = size / 2;
  const cy = size / 2;
  const r  = size / 2 - 44;
  const max = 10;

  const angle = (i) => (Math.PI * 2 * i) / N - Math.PI / 2;
  const point = (i, v) => {
    const a = angle(i);
    const rr = (v / max) * r;
    return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr];
  };

  const rings = [2, 4, 6, 8, 10].map(level => {
    const pts = Array.from({ length: N }, (_, i) => point(i, level));
    return pts.map(([x, y]) => x.toFixed(1) + ',' + y.toFixed(1)).join(' ');
  });

  const valPts = values.map((v, i) => {
    const [x, y] = point(i, v);
    return x.toFixed(1) + ',' + y.toFixed(1);
  }).join(' ');

  return (
    <svg width={size} height={size} viewBox={'0 0 ' + size + ' ' + size}
         style={{ display: 'block', margin: '0 auto', maxWidth: '100%' }}>
      {rings.map((pts, i) => (
        <polygon key={i} points={pts} fill="none"
                 stroke="#cdb89a" strokeWidth="1"
                 opacity={i === 4 ? 0.7 : 0.35} />
      ))}
      {axes.map((_, i) => {
        const [x, y] = point(i, max);
        return <line key={i} x1={cx} y1={cy} x2={x} y2={y}
                     stroke="#cdb89a" strokeWidth="1" opacity="0.45" />;
      })}
      <polygon points={valPts}
               fill="#8a6030" fillOpacity="0.18"
               stroke="#8a6030" strokeWidth="2" />
      {values.map((v, i) => {
        const [x, y] = point(i, v);
        return <circle key={i} cx={x} cy={y} r="3.5" fill="#8a6030" />;
      })}
      {axes.map((label, i) => {
        const [x, y] = point(i, max + 1.7);
        return (
          <text key={i} x={x} y={y} textAnchor="middle" dominantBaseline="middle"
                fontSize="11" fontWeight="600" fill="#3a3028">
            {label}
          </text>
        );
      })}
    </svg>
  );
}

function CategoryChip({ k, v }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'baseline', gap: 6,
      padding: '5px 10px', background: 'var(--accent-soft)',
      border: '1px solid var(--accent)', color: 'var(--accent)',
      borderRadius: 7, fontSize: 11, marginRight: 6, marginBottom: 6,
      fontWeight: 600,
    }}>
      <span style={{ opacity: 0.7, fontWeight: 400 }}>{k}</span>
      <span>{v}</span>
    </span>
  );
}

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 1800);
        } catch (_) { /* ignore */ }
      }}
      style={{
        marginTop: 10, padding: '8px 14px', fontSize: 12, borderRadius: 8,
        border: 'none', background: copied ? '#3a8a4a' : 'var(--accent)',
        color: '#fff', cursor: 'pointer', fontWeight: 600,
      }}
    >
      {copied ? '✓ コピーしました' : 'プロンプトをコピー'}
    </button>
  );
}

export default function PageBase({ data }) {
  const [openRally, setOpenRally] = useState(false);
  const [openDelta, setOpenDelta] = useState(false);

  if (!data) return <div style={{ color: 'var(--muted)' }}>データがありません。</div>;
  const { id, code, title, rawTitle, lead, sections = [], conclusion, tags = [], category, radar, rally, delta, stub } = data;

  if (stub) {
    return (
      <article style={{ maxWidth: 760, margin: '0 auto', padding: '24px 0' }}>
        <div style={{ fontSize: 11, color: 'var(--accent)', letterSpacing: 1, fontWeight: 700 }}>
          {code || ('KOI-' + String(id).padStart(3, '0'))}
        </div>
        <h1 style={{ fontSize: 24, margin: '8px 0 16px', color: 'var(--text)' }}>{rawTitle || title}</h1>
        <div style={{
          padding: '20px 22px', background: 'var(--card)', borderRadius: 12,
          color: 'var(--text-soft)', fontSize: 14, lineHeight: 1.8,
        }}>
          このページは現在準備中です。続編が公開されるまで少しだけお待ちください。
        </div>
      </article>
    );
  }

  return (
    <article style={{ maxWidth: 760, margin: '0 auto', lineHeight: 1.85, color: 'var(--text)' }}>
      <div style={{ fontSize: 11, letterSpacing: 1.5, color: 'var(--accent)', fontWeight: 700, marginBottom: 4 }}>
        {code}
      </div>
      <h1 style={{ fontSize: 26, margin: '4px 0 14px', fontWeight: 700, color: 'var(--text)', lineHeight: 1.45 }}>
        {rawTitle || title}
      </h1>

      {category && (
        <div style={{ marginBottom: 18 }}>
          <CategoryChip k="フェーズ" v={category.phase} />
          <CategoryChip k="主体"     v={category.subject} />
          <CategoryChip k="層"       v={category.layer} />
          <CategoryChip k="姿勢"     v={category.stance} />
        </div>
      )}

      {lead && (
        <p style={{
          fontSize: 14.5, color: 'var(--text-soft)', marginBottom: 28,
          padding: '16px 18px', background: 'var(--highlight)',
          borderRadius: 12, lineHeight: 1.85,
        }}>{lead}</p>
      )}

      {radar && Array.isArray(radar.axes) && Array.isArray(radar.values) && (
        <section style={{
          marginBottom: 30, padding: '20px 18px',
          background: 'var(--card)', borderRadius: 14,
        }}>
          <h2 style={{ fontSize: 16, marginBottom: 4, color: 'var(--accent-strong)', fontWeight: 700 }}>
            6軸レーダー — いまの目安
          </h2>
          <p style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 10, marginTop: 0 }}>
            ページ視点での仮の現在地。ワークの中で書き換える前提の出発点として。
          </p>
          <Radar axes={radar.axes} values={radar.values} />
          <div style={{ marginTop: 12, fontSize: 12, color: 'var(--text-soft)', display: 'flex', flexWrap: 'wrap', gap: '6px 14px' }}>
            {radar.axes.map((a, i) => (
              <span key={a}>
                {a}: <strong style={{ color: 'var(--accent)' }}>{radar.values[i]}</strong>
              </span>
            ))}
          </div>
        </section>
      )}

      {sections.map((s, i) => (
        <section key={i} style={{ marginBottom: 28 }}>
          {s.heading && (
            <h2 style={{
              fontSize: 18, marginBottom: 10, color: 'var(--text)',
              fontWeight: 700, paddingBottom: 6, borderBottom: '2px solid var(--accent-soft)',
            }}>{s.heading}</h2>
          )}
          {(s.paragraphs || []).map((p, j) => (
            <p key={j} style={{ marginBottom: 14, color: 'var(--text-soft)' }}>{p}</p>
          ))}
          {s.bullets && (
            <ul style={{ paddingLeft: 22, color: 'var(--text-soft)' }}>
              {s.bullets.map((b, j) => <li key={j} style={{ marginBottom: 6 }}>{b}</li>)}
            </ul>
          )}
        </section>
      ))}

      {Array.isArray(rally) && rally.length > 0 && (
        <section style={{
          marginBottom: 28, border: '1px solid var(--line)', borderRadius: 12, overflow: 'hidden',
          background: 'var(--card)',
        }}>
          <button
            onClick={() => setOpenRally(o => !o)}
            style={{
              width: '100%', textAlign: 'left', padding: '14px 16px',
              background: 'transparent', color: 'var(--accent-strong)',
              border: 0, fontSize: 15, cursor: 'pointer', fontWeight: 700,
              fontFamily: 'inherit',
            }}
          >
            {openRally ? '▼' : '▶'}　10問ラリー（自分のためのワーク）
          </button>
          {openRally && (
            <ol style={{ padding: '4px 28px 18px', margin: 0, color: 'var(--text-soft)' }}>
              {rally.map((q, i) => (
                <li key={i} style={{ marginBottom: 10, lineHeight: 1.8 }}>{q}</li>
              ))}
            </ol>
          )}
        </section>
      )}

      {delta && (
        <section style={{
          marginBottom: 28, border: '1px solid var(--line)', borderRadius: 12, overflow: 'hidden',
          background: 'var(--card)',
        }}>
          <button
            onClick={() => setOpenDelta(o => !o)}
            style={{
              width: '100%', textAlign: 'left', padding: '14px 16px',
              background: 'transparent', color: 'var(--accent-strong)',
              border: 0, fontSize: 15, cursor: 'pointer', fontWeight: 700,
              fontFamily: 'inherit',
            }}
          >
            {openDelta ? '▼' : '▶'}　δ（差分）分析プロンプト
          </button>
          {openDelta && (
            <div style={{ padding: '4px 16px 18px' }}>
              <p style={{ fontSize: 12, color: 'var(--muted)', marginTop: 0, marginBottom: 8 }}>
                下のテキストをそのまま ChatGPT / Claude / Gemini に貼って使えます。料金もAPI契約も不要。
              </p>
              <pre style={{
                whiteSpace: 'pre-wrap', wordBreak: 'break-word',
                background: '#fff', padding: 14, borderRadius: 8,
                fontSize: 12, lineHeight: 1.7, color: 'var(--text)', margin: 0,
                fontFamily: 'ui-monospace, "SF Mono", Menlo, monospace',
                border: '1px solid var(--line)',
              }}>{delta}</pre>
              <CopyButton text={delta} />
            </div>
          )}
        </section>
      )}

      {conclusion && (
        <section style={{
          marginTop: 32, padding: '18px 20px',
          background: 'var(--highlight)', borderRadius: 12,
        }}>
          <h3 style={{ fontSize: 15, marginTop: 0, marginBottom: 8, color: 'var(--accent-strong)', fontWeight: 700 }}>
            まとめ
          </h3>
          <p style={{ margin: 0, color: 'var(--text-soft)', lineHeight: 1.85 }}>{conclusion}</p>
        </section>
      )}

      {tags.length > 0 && (
        <div style={{ marginTop: 24, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {tags.map(t => (
            <span key={t} style={{
              fontSize: 11, padding: '4px 9px', color: 'var(--accent)',
              background: 'var(--accent-soft)', borderRadius: 6, fontWeight: 600,
            }}>#{t}</span>
          ))}
        </div>
      )}
    </article>
  );
}
