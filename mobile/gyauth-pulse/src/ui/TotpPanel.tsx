import { useEffect, useMemo, useState } from 'react';
import { decodeBase32, generateTotp, parseTotpUri, totpTiming, type TotpAlgorithm } from '../security/totp';

interface Entry { id: string; issuer: string; account: string; secret: Uint8Array; algorithm: TotpAlgorithm; digits: 6 | 8; period: number }

function Row({ entry, onDelete }: { entry: Entry; onDelete: (id: string) => void }) {
  const [now, setNow] = useState(() => Math.floor(Date.now() / 1000));
  const [code, setCode] = useState('');
  const [copied, setCopied] = useState(false);
  useEffect(() => { const timer = window.setInterval(() => setNow(Math.floor(Date.now() / 1000)), 500); return () => window.clearInterval(timer); }, []);
  useEffect(() => {
    let live = true;
    void generateTotp(entry.secret, { time: now, digits: entry.digits, period: entry.period, algorithm: entry.algorithm }).then((next) => { if (live) setCode(next); }).catch(() => { if (live) setCode(''); });
    return () => { live = false; };
  }, [entry, now]);
  const timing = totpTiming(now, entry.period);
  return (
    <article className="settings-card totp-card">
      <div className="formal-section-head"><div><strong>{entry.issuer || 'TOTP account'}</strong><p className="field-hint">{entry.account}</p></div><button type="button" className="button button-secondary" onClick={() => { if (window.confirm(`Remove ${entry.account}? This cannot be undone.`)) onDelete(entry.id); }}>Delete</button></div>
      <output className="totp-code" aria-label={`Verification code ${code.split('').join(' ')}`}>{code.replace(/(\d{3})(?=\d)/g, '$1 ')}</output>
      <div className="totp-meta"><span>{entry.digits} digits · {entry.algorithm} · {entry.period}s · {timing.remaining}s remaining</span><progress max={entry.period} value={entry.period - (timing.progress * entry.period)} aria-label="Time remaining" /></div>
      <button type="button" className="button button-primary" onClick={async () => { try { await navigator.clipboard.writeText(code); setCopied(true); window.setTimeout(() => setCopied(false), 1600); } catch { setCopied(false); } }}>{copied ? 'Copied' : 'Copy code'}</button>
    </article>
  );
}

/** Working local TOTP authenticator UI. Secrets are held in memory only in this build. */
export function TotpPanel({ onBack }: { onBack: () => void }) {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [uri, setUri] = useState('');
  const [secret, setSecret] = useState('');
  const [issuer, setIssuer] = useState('');
  const [account, setAccount] = useState('');
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const visible = useMemo(() => entries.filter((e) => (e.issuer + ' ' + e.account).toLowerCase().includes(query.toLowerCase())), [entries, query]);

  const addUri = (value: string) => {
    try {
      const p = parseTotpUri(value);
      setEntries((old) => [...old, { id: crypto.randomUUID(), issuer: p.issuer, account: p.account, secret: p.secret, algorithm: p.algorithm, digits: p.digits, period: p.period }]);
      setUri(''); setError('');
    } catch (e) { setError(e instanceof Error ? e.message : 'Invalid TOTP provisioning URI'); }
  };
  const addManual = () => {
    try {
      const decoded = decodeBase32(secret);
      if (decoded.length < 10) throw new Error('TOTP secret is too short');
      if (!account.trim()) throw new Error('Account name is required');
      setEntries((old) => [...old, { id: crypto.randomUUID(), issuer: issuer.trim(), account: account.trim(), secret: decoded, algorithm: 'SHA1', digits: 6, period: 30 }]);
      setSecret(''); setIssuer(''); setAccount(''); setError('');
    } catch (e) { setError(e instanceof Error ? e.message : 'Invalid TOTP secret'); }
  };

  return (
    <div className="page-stack formal-page totp-panel">
      <button type="button" className="back-button" onClick={onBack}>Back</button>
      <header className="page-heading page-heading-plain"><div><p className="eyebrow">Local TOTP · GYAuth</p><h1>TOTP Authenticator</h1><p>Generate standard TOTP codes offline from local entries. These are third-party authenticator entries, separate from GYAuth account MFA.</p></div></header>
      <section className="formal-banner"><div><strong>In-memory storage only in this build</strong><p>Secrets are never written to localStorage, logs or the network. Persistent Android Keystore encryption is not connected yet, so entries disappear when the app reloads.</p></div></section>
      <section className="settings-card">
        <h2>Add from otpauth:// URI</h2>
        <label className="field-label" htmlFor="totp-uri">Provisioning URI</label>
        <textarea id="totp-uri" className="text-input totp-input" value={uri} onChange={(e) => setUri(e.target.value)} placeholder="otpauth://totp/Issuer:account?secret=..." rows={3} />
        <button type="button" className="button button-primary button-large" onClick={() => addUri(uri)} disabled={!uri.trim()}>Add from URI</button>
      </section>
      <section className="settings-card">
        <h2>Add manually (SHA1 · 6 digits · 30s)</h2>
        <label className="field-label" htmlFor="totp-issuer">Issuer (optional)</label>
        <input id="totp-issuer" className="text-input" value={issuer} onChange={(e) => setIssuer(e.target.value)} />
        <label className="field-label" htmlFor="totp-account">Account name</label>
        <input id="totp-account" className="text-input" value={account} onChange={(e) => setAccount(e.target.value)} />
        <label className="field-label" htmlFor="totp-secret">Base32 secret</label>
        <input id="totp-secret" className="text-input" value={secret} onChange={(e) => setSecret(e.target.value)} autoComplete="off" spellCheck={false} />
        <button type="button" className="button button-primary button-large" onClick={addManual} disabled={!secret.trim() || !account.trim()}>Add manually</button>
      </section>
      {error && <p className="inline-error" role="alert">{error}</p>}
      <label className="field-label" htmlFor="totp-search">Search accounts</label>
      <input id="totp-search" className="text-input" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search issuer or account" />
      {visible.length === 0 ? <section className="settings-card"><p>{entries.length === 0 ? 'No authenticator entries yet. Add one from an otpauth:// URI or manual Base32 secret.' : 'No accounts match your search.'}</p></section> : visible.map((entry) => <Row key={entry.id} entry={entry} onDelete={(id) => setEntries((old) => old.filter((e) => e.id !== id))} />)}
    </div>
  );
}
