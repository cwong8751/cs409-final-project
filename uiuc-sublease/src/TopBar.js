import React from "react";
import './TopBar.css';
import {Link} from 'react-router-dom'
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
                    <li>Search</li>
                    <li>Browse</li>
                    <li>Saved</li>
                    <li><Link to="/post">Post</Link></li>
                    <li>Messages</li>

                    {user ? (
                        <>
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
