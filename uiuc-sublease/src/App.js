import React, { useState } from 'react';
import logo from './logo.svg';
import './App.css';
import TopBar from './TopBar';
import Login from './Login';
import Register from './Register';
import Listings from './Browse';
import { AuthProvider } from './AuthContext';
import Search from './Search';
import Browse from './Browse';

function AppContent() {
  const [page, setPage] = useState('home');
  return (
    <div className="App">
      <TopBar onNavigate={setPage} />

      {page === 'login' && (<Login onNavigate={setPage} />)}
      {page === 'register' && (<Register onNavigate={setPage} />)}
      {page === 'search' && <Search />}  
      {page === 'browse' && <Browse />} 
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
