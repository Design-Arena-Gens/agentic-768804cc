"use client";

import { useEffect, useMemo, useState } from 'react';

type SurveyData = {
  title: string;
  valueProposition: string;
  audience: string;
  features: string[];
  urgency: number; // 0..10
  contact?: string;
  createdAt: string; // ISO string
};

const EMPTY_SURVEY: SurveyData = {
  title: '',
  valueProposition: '',
  audience: '',
  features: [],
  urgency: 5,
  contact: '',
  createdAt: ''
};

const STORAGE_KEY = "what-do-you-want:survey";

function encodeForShare(data: SurveyData): string {
  const json = JSON.stringify(data);
  // URL-safe base64
  const b64 = typeof window === 'undefined' ? '' : btoa(unescape(encodeURIComponent(json)));
  return b64;
}

function decodeFromShare(hash: string): SurveyData | null {
  try {
    const json = decodeURIComponent(escape(atob(hash)));
    return JSON.parse(json) as SurveyData;
  } catch {
    return null;
  }
}

export default function Page() {
  const [survey, setSurvey] = useState<SurveyData>(EMPTY_SURVEY);
  const [newFeature, setNewFeature] = useState('');
  const [copied, setCopied] = useState(false);

  // Load from hash or localStorage
  useEffect(() => {
    const hash = window.location.hash.replace('#', '').trim();
    if (hash) {
      const decoded = decodeFromShare(hash);
      if (decoded) {
        setSurvey(decoded);
        return;
      }
    }
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try { setSurvey(JSON.parse(saved) as SurveyData); } catch {}
    }
  }, []);

  // Persist to localStorage
  useEffect(() => {
    if (!survey.createdAt) return; // avoid saving initial empty before interaction
    localStorage.setItem(STORAGE_KEY, JSON.stringify(survey));
  }, [survey]);

  const isValid = useMemo(() => {
    return survey.title.trim().length >= 3 &&
      survey.valueProposition.trim().length >= 10 &&
      survey.audience.trim().length >= 3 &&
      survey.features.length >= 1;
  }, [survey]);

  function update<K extends keyof SurveyData>(key: K, value: SurveyData[K]) {
    setSurvey(current => ({ ...current, [key]: value, createdAt: current.createdAt || new Date().toISOString() }));
  }

  function addFeature() {
    const value = newFeature.trim();
    if (!value) return;
    setSurvey(s => ({ ...s, features: Array.from(new Set([...s.features, value])) }));
    setNewFeature('');
  }

  function removeFeature(index: number) {
    setSurvey(s => ({ ...s, features: s.features.filter((_, i) => i !== index) }));
  }

  function exportJson() {
    const blob = new Blob([JSON.stringify(survey, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'what-do-you-want.json';
    a.click();
    URL.revokeObjectURL(url);
  }

  function importFromFile(file: File) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as SurveyData;
        setSurvey(parsed);
      } catch {}
    };
    reader.readAsText(file);
  }

  async function copyShareLink() {
    const hash = encodeForShare({ ...survey, createdAt: survey.createdAt || new Date().toISOString() });
    const url = `${window.location.origin}${window.location.pathname}#${hash}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  }

  function resetForm() {
    setSurvey({ ...EMPTY_SURVEY, createdAt: '' });
    setNewFeature('');
    localStorage.removeItem(STORAGE_KEY);
    history.replaceState(null, '', window.location.pathname);
  }

  return (
    <div className="container">
      <header className="header">
        <div className="brand"><span className="dot"/>What do you want?</div>
        <div className="pill muted">Lightweight survey ? Share via link</div>
      </header>

      <section className="card" style={{ padding: 24 }}>
        <h1 className="title">Tell us what you want to build</h1>
        <p className="subtitle">Be specific. This helps prioritize and clarify the idea.</p>

        <div className="grid" style={{ marginTop: 22 }}>
          <div className="field">
            <label className="label">Idea title</label>
            <input
              className="input"
              value={survey.title}
              onChange={e => update('title', e.target.value)}
              placeholder="e.g. A tool that turns whiteboard sketches into React components"
            />
            <span className="hint">At least 3 characters.</span>
          </div>

          <div className="field">
            <label className="label">Primary audience</label>
            <input
              className="input"
              value={survey.audience}
              onChange={e => update('audience', e.target.value)}
              placeholder="e.g. Frontend engineers, product designers, founders"
            />
            <span className="hint">Who benefits the most?</span>
          </div>
        </div>

        <div className="field" style={{ marginTop: 14 }}>
          <label className="label">Value proposition</label>
          <textarea
            className="textarea"
            value={survey.valueProposition}
            onChange={e => update('valueProposition', e.target.value)}
            placeholder="In one or two sentences, explain the core value and what problem it solves."
          />
          <span className="hint">At least 10 characters.</span>
        </div>

        <div className="field" style={{ marginTop: 14 }}>
          <label className="label">Top features</label>
          <div className="chips">
            {survey.features.map((feat, i) => (
              <span key={feat + i} className="chip">
                {feat}
                <button aria-label={`remove ${feat}`} onClick={() => removeFeature(i)}>?</button>
              </span>
            ))}
            <input
              className="chip-input"
              value={newFeature}
              onChange={e => setNewFeature(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addFeature(); } }}
              placeholder="Type a feature and press Enter"
            />
          </div>
          <span className="hint">Enter one feature at a time, press Enter to add.</span>
        </div>

        <div className="toolbar" style={{ marginTop: 18 }}>
          <div className="range">
            <span className="label">Urgency</span>
            <input type="range" min={0} max={10} value={survey.urgency} onChange={e => update('urgency', Number(e.target.value))}/>
            <span className="pill">{survey.urgency}/10</span>
          </div>
          <div style={{ width: 16 }} />
          <div className="field" style={{ flex: 1 }}>
            <input
              className="input"
              value={survey.contact || ''}
              onChange={e => update('contact', e.target.value)}
              placeholder="Contact (optional): email or X handle"
            />
          </div>
        </div>

        <div className="actions" style={{ marginTop: 22 }}>
          <button
            className={`btn primary`}
            onClick={() => update('createdAt', new Date().toISOString())}
            disabled={!isValid}
            title={!isValid ? 'Please fill required fields' : 'Save locally'}
          >Save</button>

          <button className="btn" onClick={exportJson}>Export JSON</button>

          <label className="btn ghost" style={{ cursor: 'pointer' }}>
            Import JSON
            <input type="file" accept="application/json" style={{ display: 'none' }} onChange={e => {
              const file = e.target.files?.[0];
              if (file) importFromFile(file);
            }}/>
          </label>

          <button className="btn success" onClick={copyShareLink} disabled={!isValid}>{copied ? 'Copied!' : 'Copy share link'}</button>

          <button className="btn danger" onClick={resetForm}>Reset</button>
        </div>

        <p className="footer">Your data stays in your browser unless you share a link.</p>
      </section>

      <footer className="footer">
        Inspired by thoughtful product discovery. Built for quick sharing.
      </footer>
    </div>
  );
}
