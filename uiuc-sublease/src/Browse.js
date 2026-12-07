import React, { useState, useEffect } from "react";
import './Browse.css';

function BrowsePage({ onNavigate }) {
    const [listings, setListings] = useState([]);
    const [rooms, setRooms] = useState("");
    const [bathrooms, setBathrooms] = useState("");
    const [start, setStart] = useState("");
    const [end, setEnd] = useState("");
    const [gender, setGender] = useState("anyone");
    const [pets, setPets] = useState(false);
    const [parking, setParking] = useState(false);
    const [maxPrice, setMaxPrice] = useState("");
    const [location, setLocation] = useState("");

    useEffect(() => {
        fetch("http://localhost:5001/api/listings")
            .then((res) => res.json())
            .then((data) => setListings(data.data));
    }, []);
    const results = listings.filter((l) => {
        if (rooms && l.bedrooms !== Number(rooms)) return false;
        if (bathrooms && l.bathrooms !== Number(bathrooms)) return false;
        if (start && new Date(l.availableFrom) > new Date(start)) return false;
        if (end && new Date(l.availableTo) < new Date(end)) return false;
        if (gender !== "anyone" && l.genderPreference && l.genderPreference !== gender) return false;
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

                <label>Looking for</label>
                <select value={gender} onChange={(e) => setGender(e.target.value)}>
                    <option value="anyone">Anyone</option>
                    <option value="female">Female</option>
                    <option value="male">Male</option>
                </select>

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
            </div>

            <div className="browse-results">
                <h1>Browse</h1>
                <div className="browse-cards" >
                    {results.map((l) => (
                        <div key={l._id} className="browse-card" onClick={() => onNavigate("listing", l._id)}>
                            <h3>{l.title}</h3>
                            <p>${l.monthlyRent}/mo · {l.bedrooms} rooms · {l.bathrooms} bath</p>
                            <p>{l.address}</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
export default BrowsePage;