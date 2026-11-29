import React from "react";
import './TopBar.css';

function TopBar() {
    return (
        <div className="topbar-container">
            <nav>
                <ul>
                    <li>UIUC Sublease</li>
                    <li>Search</li>
                    <li>Browse</li>
                    <li>Saved</li>
                    <li>Post</li>
                    <li>Messages</li>
                </ul>
            </nav>
        </div>
    )
}

export default TopBar;
