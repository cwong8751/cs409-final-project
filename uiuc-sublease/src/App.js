import React, { useState } from 'react';
import './App.css';
import TopBar from './TopBar';
import PostSuccessPage from './PostSuccess';
import ListingDetailPage from './ListingDetail';
import Login from './Login';
import Register from './Register';
import SavedPage from './Saved';
import PostListingPage from './PostListing';
import { AuthProvider } from './AuthContext';
import Search from './Search';
import Browse from './Browse';

function AppContent() {
  const [page, setPage] = useState('home');
  const [listingId, setListingId] = useState(null);

  // onNavigate('listing', id) opens a listing; other pages ignore the id
  function navigate(nextPage, id) {
    if (id !== undefined) setListingId(id);
    setPage(nextPage);
  }

  return (
    <div className="App">
      <TopBar onNavigate={navigate} />

      {page === 'login' && (<Login onNavigate={setPage} />)}
      {page === 'register' && (<Register onNavigate={setPage} />)}
      {page === 'search' && (<Search onNavigate={navigate} />)}
      {page === 'browse' && (<Browse onNavigate={navigate} />)}
      {page === 'post' && (<PostListingPage onNavigate={navigate} />)}
      {page === 'post-success' && (<PostSuccessPage onNavigate={navigate} />)}
      {page === 'listing' && (<ListingDetailPage listingId={listingId} onNavigate={navigate} />)}
      {page === 'saved' && (<SavedPage onNavigate={navigate} />)}

      {page === 'home' && (
        <div>
          <h1>Welcome to UIUC Sublease</h1>
          <p>Find your next home near campus.</p>
        </div>
      )}
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
