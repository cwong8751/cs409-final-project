import React, { useState, useEffect } from "react";
import './Search.css';

function SearchPage({ onNavigate }) {
    const [query, setQuery] = useState("");
    const [listings, setListings] = useState([]);

    useEffect(() => {
        fetch(`${process.env.REACT_APP_API_URL}/api/listings`)
            .then((res) => res.json())
            .then((data) => setListings(data.data));
    }, []);

    const results = listings.filter((l) =>
        (l.title + " " + l.address).toLowerCase().includes(query.toLowerCase())
    );
    return (
        <div className="search-container">
            <h1>Search</h1>
            <input
                type="text"
                className="search-input"
                placeholder="Search listings"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
            />

            <div className="search-results">
                {results.map((l) => (
                    <div key={l._id} className="search-card" onClick={() => onNavigate("listing", l._id)}>
                        <h3>{l.title}</h3>
                        <p>${l.monthlyRent}/mo</p>
                        <p>{l.address}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default SearchPage;