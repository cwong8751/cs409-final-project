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
import WelcomePage from './Welcome';
import Messages from './Messages';

function AppContent() {
  const [page, setPage] = useState('home');
  const [listingId, setListingId] = useState(null);
  const [messageTarget, setMessageTarget] = useState(null);

  // onNavigate('listing', id) opens a listing; other pages ignore the id
  function navigate(nextPage, data) {
    if (nextPage === 'listing' && data !== undefined) {
      setListingId(data);
    }

    if (nextPage === 'messages') {
      setMessageTarget(data || null);
    }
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
      {page === 'messages' && (<Messages initialConversation={messageTarget} onNavigate={navigate}/>)}
      {page === 'saved' && (<SavedPage onNavigate={navigate} />)}

      {page === 'home' && (
        <WelcomePage onNavigate={navigate} />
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
