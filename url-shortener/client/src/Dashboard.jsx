import React, { useEffect, useState } from 'react';
import { api, normalizeUrl } from './api.js';
import { useAuth } from './AuthContext.jsx';

export default function Dashboard() {
  const { token, user, logout } = useAuth();
  const [url, setUrl] = useState('');
  const [links, setLinks] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(null);

  useEffect(() => {
    api('/urls', { token })
      .then(setLinks)
      .catch((err) => (err.status === 401 ? logout() : setError(err.message)));
  }, [token]);

  async function create(e) {
    e.preventDefault();
    setError('');
    if (!normalizeUrl(url)) {
      setError('Enter a valid web address, like https://example.com.');
      return;
    }
    setBusy(true);
    try {
      const link = await api('/urls', { method: 'POST', body: { originalUrl: url }, token });
      setLinks([link, ...links]);
      setUrl('');
    } catch (err) {
      if (err.status === 401) logout();
      else setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function remove(id) {
    try {
      await api(`/urls/${id}`, { method: 'DELETE', token });
      setLinks(links.filter((l) => l.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  async function copy(link) {
    await navigator.clipboard.writeText(link.shortUrl);
    setCopied(link.id);
    setTimeout(() => setCopied(null), 1500);
  }

  const totalClicks = links.reduce((sum, l) => sum + l.clicks, 0);

  return (
    <main className="dash">
      <header>
        <h1>Shortly</h1>
        <div>
          <span>{user?.name}</span>
          <button className="link" onClick={logout}>Log out</button>
        </div>
      </header>

      <form className="shorten" onSubmit={create}>
        <input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="Paste a long web address"
          aria-label="Long web address"
        />
        <button className="primary" disabled={busy}>{busy ? 'Shortening...' : 'Shorten link'}</button>
      </form>
      {error && <p className="error" role="alert">{error}</p>}

      <p className="summary">
        {links.length} {links.length === 1 ? 'link' : 'links'}, {totalClicks} total {totalClicks === 1 ? 'click' : 'clicks'}
      </p>

      {links.length === 0 ? (
        <p className="empty">No links yet. Paste a web address above to create your first short link.</p>
      ) : (
        <ul className="links">
          {links.map((l) => (
            <li key={l.id}>
              <div className="info">
                <a href={l.shortUrl} target="_blank" rel="noreferrer">{l.shortUrl}</a>
                <span className="orig" title={l.originalUrl}>{l.originalUrl}</span>
              </div>
              <div className="clicks"><strong>{l.clicks}</strong> {l.clicks === 1 ? 'click' : 'clicks'}</div>
              <div className="actions">
                <button onClick={() => copy(l)}>{copied === l.id ? 'Copied' : 'Copy'}</button>
                <button className="danger" onClick={() => remove(l.id)}>Delete</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
