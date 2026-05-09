import React, { useState } from 'react';

/**
 * PageBase - data-driven page template for koi-suite.
 * Renders title, lead, 4-tier category, 6-axis radar (SVG), 10-question rally,
 * sections (paragraphs + bullets), delta-prompt block (copy-to-clipboard), conclusion, tags.
 */

function Radar({ axes, values, size = 280 }) {
  const N = axes.length;
  const cx = size / 2;
  const cy = size / 2;
  const r  = size / 2 - 36;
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
    <svg width={size} height={size} viewBox={'0 0 ' + size + ' ' + size} style={{ display: 'block', margin: '0 auto' }}>
      {rings.map((pts, i) => (
        <polygon key={i} points={pts} fill="none" stroke="#334155" strokeWidth="1" opacity={i === 4 ? 0.6 : 0.3} />
      ))}
      {axes.map((_, i) => {
        const [x, y] = point(i, max);
        return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="#334155" strokeWidth="1" opacity="0.4" />;
      })}
      <polygon points={valPts} fill="#3b82f6" fillOpacity="0.25" stroke="#60a5fa" strokeWidth="2" />
      {values.map((v, i) => {
        const [x, y] = point(i, v);
        return <circle key={i} cx={x} cy={y} r="3" fill="#60a5fa" />;
      })}
      {axes.map((label, i) => {
        const [x, y] = point(i, max + 1.6);
        return (
          <text key={i} x={x} y={y} textAnchor="middle" dominantBaseline="middle" fontSize="11" fill="#cbd5e1">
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
      padding: '4px 10px', background: '#1e293b', border: '1px solid #334155',
      borderRadius: 999, fontSize: 12, marginRight: 8, marginBottom: 8,
    }}>
      <span style={{ opacity: 0.55 }}>{k}</span>
      <span style={{ color: '#e2e8f0' }}>{v}</span>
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
          setTimeout(() => setCopied(false), 1500);
        } catch (_) { /* ignore */ }
      }}
      style={{
        marginTop: 8, padding: '6px 12px', fontSize: 12, borderRadius: 6,
        border: '1px solid #475569', background: copied ? '#16a34a' : '#0f172a',
        color: '#e2e8f0', cursor: 'pointer',
      }}
    >
      {copied ? 'コピー済み' : 'プロンプトをコピー'}
    </button>
  );
}

export default function PageBase({ data }) {
  const [openRally, setOpenRally] = useState(false);
  const [openDelta, setOpenDelta] = useState(false);

  if (!data) return <div style={{ opacity: 0.6 }}>No data.</div>;
  const { id, code, title, lead, sections = [], conclusion, tags = [], category, radar, rally, delta, stub } = data;

  if (stub) {
    return (
      <article style={{ maxWidth: 760, margin: '0 auto' }}>
        <div style={{ fontSize: 12, opacity: 0.6 }}>{code || ('KOI-' + String(id).padStart(3, '0'))}</div>
        <h1 style={{ fontSize: 24, margin: '8px 0 16px' }}>{title}</h1>
        <p style={{ opacity: 0.7 }}>このページは未公開です。</p>
      </article>
    );
  }

  return (
    <article style={{ maxWidth: 760, margin: '0 auto', lineHeight: 1.85 }}>
      <div style={{ fontSize: 12, opacity: 0.6 }}>{code}</div>
      <h1 style={{ fontSize: 26, margin: '8px 0 12px' }}>{title}</h1>

      {category && (
        <div style={{ marginBottom: 16 }}>
          <CategoryChip k="フェーズ" v={category.phase} />
          <CategoryChip k="主体"     v={category.subject} />
          <CategoryChip k="層"       v={category.layer} />
          <CategoryChip k="姿勢"     v={category.stance} />
        </div>
      )}

      {lead && (
        <p style={{
          fontSize: 15, opacity: 0.9, marginBottom: 24,
          padding: 14, background: '#0b1220', border: '1px solid #1e293b', borderRadius: 8,
        }}>{lead}</p>
      )}

      {radar && Array.isArray(radar.axes) && Array.isArray(radar.values) && (
        <section style={{ marginBottom: 28 }}>
          <h2 style={{ fontSize: 18, marginBottom: 8 }}>6軸レーダー(初期値)</h2>
          <p style={{ fontSize: 12, opacity: 0.6, marginBottom: 6 }}>
            このページの観点で、想定される現在地のひな形。実値はワークの中で書き換える前提。
          </p>
          <Radar axes={radar.axes} values={radar.values} />
          <div style={{ marginTop: 8, fontSize: 12, opacity: 0.7 }}>
            {radar.axes.map((a, i) => (
              <span key={a} style={{ marginRight: 12 }}>
                {a}: <strong>{radar.values[i]}</strong>
              </span>
            ))}
          </div>
        </section>
      )}

      {sections.map((s, i) => (
        <section key={i} style={{ marginBottom: 28 }}>
          {s.heading && <h2 style={{ fontSize: 19, marginBottom: 10 }}>{s.heading}</h2>}
          {(s.paragraphs || []).map((p, j) => (
            <p key={j} style={{ marginBottom: 12 }}>{p}</p>
          ))}
          {s.bullets && (
            <ul style={{ paddingLeft: 22 }}>
              {s.bullets.map((b, j) => <li key={j} style={{ marginBottom: 6 }}>{b}</li>)}
            </ul>
          )}
        </section>
      ))}

      {Array.isArray(rally) && rally.length > 0 && (
        <section style={{ marginBottom: 28, border: '1px solid #1e293b', borderRadius: 8, overflow: 'hidden' }}>
          <button
            onClick={() => setOpenRally(o => !o)}
            style={{
              width: '100%', textAlign: 'left', padding: '12px 14px',
              background: '#111827', color: '#e2e8f0', border: 0, fontSize: 16, cursor: 'pointer',
            }}
          >
            {openRally ? '▼' : '▶'} 10問ラリー(自分用ワーク)
          </button>
          {openRally && (
            <ol style={{ padding: '12px 28px', margin: 0 }}>
              {rally.map((q, i) => (
                <li key={i} style={{ marginBottom: 10 }}>{q}</li>
              ))}
            </ol>
          )}
        </section>
      )}

      {delta && (
        <section style={{ marginBottom: 28, border: '1px solid #1e293b', borderRadius: 8, overflow: 'hidden' }}>
          <button
            onClick={() => setOpenDelta(o => !o)}
            style={{
              width: '100%', textAlign: 'left', padding: '12px 14px',
              background: '#111827', color: '#e2e8f0', border: 0, fontSize: 16, cursor: 'pointer',
            }}
          >
            {openDelta ? '▼' : '▶'} δ(差分)分析プロンプト
          </button>
          {openDelta && (
            <div style={{ padding: '12px 14px' }}>
              <pre style={{
                whiteSpace: 'pre-wrap', wordBreak: 'break-word',
                background: '#0b1220', padding: 12, borderRadius: 6,
                fontSize: 12, lineHeight: 1.6, color: '#cbd5e1', margin: 0,
              }}>{delta}</pre>
              <CopyButton text={delta} />
            </div>
          )}
        </section>
      )}

      {conclusion && (
        <section style={{ marginTop: 32, padding: 16, background: '#1e293b', borderRadius: 8 }}>
          <h3 style={{ fontSize: 16, marginBottom: 8 }}>まとめ</h3>
          <p style={{ margin: 0 }}>{conclusion}</p>
        </section>
      )}

      {tags.length > 0 && (
        <div style={{ marginTop: 24, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {tags.map(t => (
            <span key={t} style={{ fontSize: 12, padding: '4px 8px', background: '#334155', borderRadius: 4 }}>#{t}</span>
          ))}
        </div>
      )}
    </article>
  );
}
