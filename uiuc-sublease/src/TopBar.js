import React from "react";
import './TopBar.css';
import {Link} from 'react-router-dom'

function TopBar() {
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
                </ul>
            </nav>
        </div>
    )
}

export default TopBar;
