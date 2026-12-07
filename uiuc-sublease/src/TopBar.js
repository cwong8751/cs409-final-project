import React, { useState } from "react";
import './TopBar.css';
import { useAuth } from './AuthContext';

function TopBar({ onNavigate }) {
    const { user, logout } = useAuth();

    function handleLogout() {
        logout();
        onNavigate('home');
    }
    return (
        <div className="topbar-container">
            <nav>
                <ul>
                    <li>UIUC Sublease</li>
                    <li>
                        <button type="button" onClick={() => onNavigate('search')}>
                            Search
                        </button>
                    </li>
                    <li>
                        <button type="button" onClick={() => onNavigate('browse')}>
                            Browse
                        </button>
                    </li>
                    <li>Messages</li>

                    {user ? (
                        <>
                            <li>
                                <button type="button" onClick={() => onNavigate('saved')}>
                                    Saved
                                </button>
                            </li>
                            <li>
                                <button type="button" onClick={() => onNavigate('post')}>
                                    Post
                                </button>
                            </li>
                            <li>Hello, {user.firstName}</li>
                            <li>
                                <button type="button" onClick={handleLogout}>
                                    Log Out
                                </button>
                            </li>
                        </>
                    ) : (
                        <>
                            <li>
                                <button
                                    type="button"
                                    onClick={() => onNavigate('login')}
                                >
                                    Log In
                                </button>
                            </li>
                            <li>
                                <button
                                    type="button"
                                    onClick={() => onNavigate('register')}
                                >
                                    Sign Up
                                </button>
                            </li>
                        </>
                    )}
                </ul>
            </nav>
        </div>
    );
}

export default TopBar;
