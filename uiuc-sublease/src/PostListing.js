import React from "react";
import { useState } from "react";
import './PostListing.css';

function PostListingPage() {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [location, setLocation] = useState("");
    const [rooms, setRooms] = useState(0);
    const [toilets, setToilets] = useState(0);
    const [squareFeet, setSquareFeet] = useState(0);
    const [monthlyRent, setMonthlyRent] = useState(0);
    const [availabilityTo, setAvailabilityTo] = useState();
    const [availabilityFrom, setAvailabilityFrom] = useState();

    // create new listing 
    async function createNewListing(e) {
        e.preventDefault();

        // TODO: check if user is logged in 

        // error check 
        if(title == "" || description == "" || location == "" || squareFeet == "" || availabilityFrom == null || availabilityFrom == null) {
            alert("title, description, location, apartment size, availability information is empty!");
            return;
        }

        // build json objection 
        const newListingObject = {title: title, description: description, location: location, squareFeet: squareFeet, availabilityFrom: availabilityFrom, availabilityTo: availabilityTo
            , rooms: rooms, toilets: toilets, monthlyRent: monthlyRent
        };

        // call api 
        try {
            const result = await fetch("http://localhost:5000/api/listings", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(newListingObject),
            });

            if (!result.ok) {
                alert("server error: " + result.status);
            }
        }
        catch (error) {
            alert("failed to post your listing: " + error);
        }
    }

    return (
        <div className="post-listing-container">
            <form onSubmit={createNewListing}>
                <div className="post-listing-form">
                    <div className="post-listing-left">
                        <div className="individual-listing-container">
                            <label>Sublease Title</label>
                            <input required value={title} onChange={(e) => setTitle(e.target.value)} type="text" placeholder="e.g. Garden View Apartments"></input>
                        </div>

                        <div className="individual-listing-container">
                            <label>Sublease description</label>
                            <input required type="text" placeholder="Describe the space." value={description} onChange={(e) => setDescription(e.target.value)} ></input>
                        </div>

                        <div className="individual-listing-container">
                            <label>Location</label>
                            <input required type="text" placeholder="Street addresss or neighborhood" value={location} onChange={(e) => setLocation(e.target.value)}></input>
                        </div>

                        <div className="individual-listing-container">
                            <label>Number of rooms</label>
                            <input type="select" value={rooms} onChange={(e) => setRooms(e.target.value)}></input>
                        </div>

                        <div className="individual-listing-container">
                            <label>Number of Toilets</label>
                            <input type="select" value={toilets} onChange={(e) => setToilets(e.target.value)}></input>
                        </div>

                        <div className="individual-listing-container">
                            <label>Square feet</label>
                            <input required type="number" value={squareFeet} onChange={(e) => setSquareFeet(e.target.value)}></input>
                        </div>

                        <div className="individual-listing-container">
                            <label>Monthly rent</label>
                            <input required type="number" value={monthlyRent} onChange={(e) => setMonthlyRent(e.target.value)}></input>
                        </div>

                        <div className="individual-listing-container">
                            <label>Availability</label>
                            <input required type="datetime-local" value={availabilityFrom} onChange={(e) => setAvailabilityFrom(e.target.value)}></input>
                            <input required type="datetime-local" value={availabilityTo} onChange={(e) => setAvailabilityTo(e.target.value)}></input>
                        </div>

                    </div>

                    <div>
                        <input type="file"></input>
                    </div>
                </div>

                <button type="submit">Post listing</button>
            </form>
        </div>
    )
}

export default PostListingPage;