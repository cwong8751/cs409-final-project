import React, { useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import './Saved.css';

const API = `${process.env.REACT_APP_API_URL}/api/saved`;

function SavedPage({ onNavigate }) {
  const { token } = useAuth();
  const [saved, setSaved] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sortBy, setSortBy] = useState('newest')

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

  const sorted = [...saved].sort((a, b) => {
    if (sortBy === 'rent-low') return a.listing.monthlyRent - b.listing.monthlyRent;
    if (sortBy === 'rent-high') return b.listing.monthlyRent - a.listing.monthlyRent;
    if (sortBy === 'oldest') return new Date(a.savedAt) - new Date(b.savedAt);
    return new Date(b.savedAt) - new Date(a.savedAt); 
  });

  return (
    <div className="saved-container">
      <h1>Saved Listings</h1>
      {error && <p className="saved-error">{error}</p>}

      {saved.length > 1 && (
        <div className="saved-sort">
          <label htmlFor="saved-sort">Sort by</label>
          <select id="saved-sort" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="newest">Recently saved</option>
            <option value="oldest">Oldest saved</option>
            <option value="rent-low">Rent: low to high</option>
            <option value="rent-high">Rent: high to low</option>
          </select>
        </div>
      )}

      {saved.length === 0 ? (
        <p>You haven't saved any listings yet. Save a listing while browsing and it will show up here.</p>
      ) : (
        <div className="saved-cards">
          {sorted.map((s) => (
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