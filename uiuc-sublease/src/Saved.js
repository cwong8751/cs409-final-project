import React, { useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import './Saved.css';

const API = 'http://localhost:5001/api/saved';

function SavedPage({ onNavigate }) {
  const { token } = useAuth();
  const [saved, setSaved] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // load saved listings when the page opens (and again if the token changes)
  useEffect(() => {
    if (!token) return;
    fetch(API, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => {
        if (!res.ok) throw new Error('Could not load saved listings');
        return res.json();
      })
      .then((body) => setSaved(body.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [token]);

  async function handleRemove(listingId) {
    const res = await fetch(`${API}/${listingId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    // 404 = it was already gone, so remove it from the screen either way
    if (res.ok || res.status === 404) {
      setSaved((prev) => prev.filter((s) => s.listing._id !== listingId));
    } else {
      setError('Could not remove listing. Try again.');
    }
  }

  if (!token) {
    return (
      <div className="saved-container">
        <h1>Saved Listings</h1>
        <p>Log in to see the listings you've saved.</p>
        <button type="button" onClick={() => onNavigate('login')}>
          Log In
        </button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="saved-container">
        <p>Loading…</p>
      </div>
    );
  }

  return (
    <div className="saved-container">
      <h1>Saved Listings</h1>
      {error && <p className="saved-error">{error}</p>}

      {saved.length === 0 ? (
        <p>You haven't saved any listings yet. Save a listing while browsing and it will show up here.</p>
      ) : (
        <div className="saved-cards">
          {saved.map((s) => (
            <div key={s.listing._id} className="saved-card">
              {s.listing.images?.[0] && (
                <img src={s.listing.images[0].url} alt={s.listing.title} />
              )}
              <div className="saved-card-body">
                <h3>{s.listing.title}</h3>
                <p>${s.listing.monthlyRent}/mo · {s.listing.bedrooms} bed · {s.listing.bathrooms} bath</p>
                <p className="saved-address">{s.listing.address}</p>
                {s.notes && <p className="saved-notes">Note: {s.notes}</p>}
                <button type="button" onClick={() => handleRemove(s.listing._id)}>
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default SavedPage;