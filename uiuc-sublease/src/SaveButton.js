import React, { useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import './SaveButton.css';

const API = `${process.env.REACT_APP_API_URL}/api/saved`;

function SaveButton({ listingId, initiallySaved = false, onNavigate }) {
  const { token } = useAuth();
  const [saved, setSaved] = useState(initiallySaved);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  // the page may learn the saved state after this button first renders
  useEffect(() => {
    setSaved(initiallySaved);
  }, [initiallySaved]);

  async function handleClick(e) {
    e.stopPropagation();
    // not logged in: send them to the login page instead of failing silently
    if (!token) {
      if (onNavigate) onNavigate('login');
      return;
    }

    setBusy(true);
    setError('');

    try {
      const res = await fetch(`${API}/${listingId}`, {
        method: saved ? 'DELETE' : 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });

      // 409 = already saved, 404 = already removed.
      // Either way the listing ends up how the user wanted, so flip the button.
      if (res.ok || res.status === 409 || res.status === 404) {
        setSaved(!saved);
      } else {
        throw new Error('Request failed');
      }
    } catch (err) {
      setError('Could not update. Try again.');
    } finally {
      setBusy(false);
    }
  }

  let label = saved ? '★ Saved' : '☆ Save';
  if (!token) label = 'Log In to Save';

  return (
    <span className="save-button-wrapper">
      <button
        type="button"
        className={saved ? 'save-button save-button-active' : 'save-button'}
        onClick={handleClick}
        disabled={busy || (!token && !onNavigate)}
        aria-pressed={saved}
      >
        {busy ? '…' : label}
      </button>
      {error && <span className="save-button-error">{error}</span>}
    </span>
  );
}

export default SaveButton;