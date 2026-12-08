
import React, { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

function isTokenValid(token) {
  if (!token) return false;

  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return typeof payload.exp === 'number' &&
      payload.exp * 1000 > Date.now();
  } catch {
    return false;
  }
}

function getSavedAuth() {
  try {
    const saved = JSON.parse(sessionStorage.getItem('auth'));

    if (saved?.user && isTokenValid(saved.token)) {
      return saved;
    }
  } catch {
    // Invalid or missing saved login
  }

  sessionStorage.removeItem('auth');
  return { user: null, token: null };
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(getSavedAuth);

  const user = isTokenValid(auth.token) ? auth.user : null;
  const token = isTokenValid(auth.token) ? auth.token : null;

  function login(userData, authToken) {
    const newAuth = {
      user: userData,
      token: authToken
    };

    sessionStorage.setItem('auth', JSON.stringify(newAuth));
    setAuth(newAuth);
  }

  function logout() {
    sessionStorage.removeItem('auth');
    setAuth({ user: null, token: null });
  }

  function isUserLoggedIn() {
    return user !== null;
  }

  return (
    <AuthContext.Provider
      value={{ user, token, login, logout, isUserLoggedIn }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
