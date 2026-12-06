import React, { useState } from 'react';
import logo from './logo.svg';
import './App.css';
import PostListingPage from './PostListing';
import TopBar from './TopBar';
import { BrowserRouter, Routes, Route } from "react-router-dom"
import PostSuccessPage from './PostSuccess';
import ListingDetailPage from './ListingDetail';
import Login from './Login';
import Register from './Register';
import { AuthProvider } from './AuthContext';

function AppContent() {
  const [page, setPage] = useState('home');
  return (
    <div className="App">
      <TopBar onNavigate={setPage} />

      {page === 'login' && (<Login onNavigate={setPage} />)}
      {page === 'register' && (<Register onNavigate={setPage} />)}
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
