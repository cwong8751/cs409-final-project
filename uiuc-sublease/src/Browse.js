import React, { useState, useEffect } from "react";
import { useAuth } from './AuthContext';
import './Browse.css';
import SaveButton from './SaveButton';

const GENDER_OPTIONS = [{value: "any", label: 'Any' },
                        {value: "women", label: "Women only"},
                        {value: "men", label: "Men only"},
                        {value: "coed", label: "Co-ed"}
];

function BrowsePage({onNavigate}) {
    const { user } = useAuth();
    const [listings, setListings] = useState([]);
    const [rooms, setRooms] = useState("");
    const [bathrooms, setBathrooms] = useState("");
    const [start, setStart] = useState("");
    const [end, setEnd] = useState("");
    const [gender, setGender] = useState("any");
    const [pets, setPets] = useState(false);
    const [parking, setParking] = useState(false);
    const [maxPrice, setMaxPrice] = useState("");
    const [location, setLocation] = useState("");
    const { token } = useAuth();
    const [savedIds, setSavedIds] = useState(new Set());
    const [maxDistance, setMaxDistance] = useState("");

    useEffect(() => {
        
        fetch(`${process.env.REACT_APP_API_URL}/api/listings`)
            .then((res) => res.json())
            .then((data) => setListings(data.data));
    }, []);

    useEffect(() => {
        if (!token) {
            setSavedIds(new Set());
            return;
        }
        fetch(`${process.env.REACT_APP_API_URL}/api/saved`, { headers: { Authorization: `Bearer ${token}` } })
            .then((res) => (res.ok ? res.json() : { data: [] }))
            .then((body) => setSavedIds(new Set(body.data.map((s) => s.listing._id))))
            .catch(() => setSavedIds(new Set()));
    }, [token]);

    const results = listings.filter((l) => {
        if (rooms && l.bedrooms !== Number(rooms)) return false;
        if (bathrooms && l.bathrooms !== Number(bathrooms)) return false;
        if (start && new Date(l.availableFrom) > new Date(start)) return false;
        if (end && new Date(l.availableTo) < new Date(end)) return false;
        if (gender !== "any" && l.genderPreference !== gender) return false;
        if (maxDistance && !(l.distanceFromCampus <= Number(maxDistance))) return false;
        if (pets && !l.petFriendly) return false;
        if (parking && !l.parking) return false;
        if (maxPrice && l.monthlyRent > Number(maxPrice)) return false;
        if (location && !l.address.toLowerCase().includes(location.toLowerCase())) return false;
        return true;
    });
    console.log("from database:", listings.length, "after filters:", results.length);
    return (
        <div className="browse-container">
            <div className="browse-filters">
                <label>Rooms</label>
                <input type="number" value={rooms} onChange={(e) => setRooms(e.target.value)} />

                <label>Bathrooms</label>
                <input type="number" value={bathrooms} onChange={(e) => setBathrooms(e.target.value)} />

                <label>Start date</label>
                <input type="date" value={start} onChange={(e) => setStart(e.target.value)} />

                <label>End date</label>
                <input type="date" value={end} onChange={(e) => setEnd(e.target.value)} />

                <fieldset className="browse-pills">
                    <legend>Who it's for</legend>
                    {GENDER_OPTIONS.map((opt) => (
                        <label key={opt.value}>
                            <input
                                type="radio"
                                name="gender"
                                value={opt.value}
                                checked={gender === opt.value}
                                onChange={() => setGender(opt.value)}
                            />
                            <span>{opt.label}</span>
                        </label>
                    ))}
                </fieldset>

                <label className="checkbox-row">
                    Pet friendly
                    <input type="checkbox" checked={pets} onChange={(e) => setPets(e.target.checked)} />
                </label>

                <label className="checkbox-row">
                    Parking
                    <input type="checkbox" checked={parking} onChange={(e) => setParking(e.target.checked)} />
                </label>

                <label>Max price</label>
                <input type="number" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} />

                <label>Location</label>
                <input type="text" value={location} onChange={(e) => setLocation(e.target.value)} />

                
                <label htmlFor="browse-distance">
                    Max distance from campus: {maxDistance ? `${maxDistance} mi` : "Any"}
                </label>
                <input
                    id="browse-distance"
                    type="range"
                    min="0.5"
                    max="5"
                    step="0.5"
                    value={maxDistance || 5}
                    onChange={(e) => setMaxDistance(e.target.value === "5" ? "" : e.target.value)}
                />
            </div>

            <div className="browse-results">
                <h1>Browse</h1>
                <div className="browse-cards" >
                    {results.map((l) => {
                        const listerId = l.lister?._id || l.lister;
                        const isOwnListing =
                            user && String(user._id || user.id) === String(listerId);

                        return (
                            <div
                                key={l._id}
                                className={`browse-card ${isOwnListing ? 'own-listing' : ''}`}
                                onClick={() => onNavigate("listing", l._id)}
                            >
                                {isOwnListing && (
                                    <span className="own-listing-badge">Your Listing</span>
                                )}

                                <h3>{l.title}</h3>
                                <p>${l.monthlyRent}/mo · {l.bedrooms} rooms · {l.bathrooms} bath</p>
                                <p>{l.address}</p>

                                <SaveButton
                                    listingId={l._id}
                                    initiallySaved={savedIds.has(l._id)}
                                    onNavigate={onNavigate}
                                />
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
export default BrowsePage;