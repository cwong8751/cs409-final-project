import React, { useState, useEffect } from "react";
import './TopBar.css';
import { useAuth } from './AuthContext';

function TopBar({ onNavigate }) {
    const { user, token, logout } = useAuth();
    const [unreadCount, setUnreadCount] = useState(0);

    useEffect(() => {
        if (!user || !token) {
            setUnreadCount(0);
            return;
        }

        let active = true;

        async function fetchUnreadCount() {
            try {
                const res = await fetch(`${process.env.REACT_APP_API_URL}/api/messages`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                if (!res.ok) return;

                const messages = await res.json();
                const myId = String(user._id || user.id);

                const unread = messages.filter(
                    (message) =>
                        String(message.receiver?._id || message.receiver) === myId &&
                        message.read === false
                );

                if (active) {
                    setUnreadCount(unread.length);
                }
            } catch (err) {
                console.error('Failed to check unread messages:', err);
            }
        }

        fetchUnreadCount();

        const interval = setInterval(fetchUnreadCount, 15000);
        window.addEventListener('messagesRead', fetchUnreadCount);

        return () => {
            active = false;
            clearInterval(interval);
            window.removeEventListener('messagesRead', fetchUnreadCount);
        };
    }, [user, token]);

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
                    <li>
                        <button
                            type="button"
                            onClick={() => onNavigate(user ? 'messages' : 'login')}
                        >
                            Messages
                            {unreadCount > 0 && (
                                <span className="message-notification">
                                    {unreadCount}
                                </span>
                            )}
                        </button>
                    </li>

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
