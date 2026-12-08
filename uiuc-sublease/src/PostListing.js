import React, { useEffect } from "react";
import { useState } from "react";
import './PostListing.css';
import { useAuth } from './AuthContext';
import Unauthorized from './Unauthorized';

function PostListingPage({ onNavigate }) {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [location, setLocation] = useState("");
    const [rooms, setRooms] = useState(0);
    const [toilets, setToilets] = useState(0);
    const [squareFeet, setSquareFeet] = useState(0);
    const [monthlyRent, setMonthlyRent] = useState(0);
    const [availabilityTo, setAvailabilityTo] = useState();
    const [availabilityFrom, setAvailabilityFrom] = useState();
    const [images, setImages] = useState([]);
    const { user, token } = useAuth();
    const [userUploadImagePreviews, setUserUploadImagePreviews] = useState([]);

    useEffect(() => {
        const urls = images.map((file) => URL.createObjectURL(file));
        setUserUploadImagePreviews(urls);

        return () => urls.forEach((url) => URL.revokeObjectURL(url));
    }, [images]);

    function removeImage(index) {
        setImages((prev) => prev.filter((_, i) => i !== index));
    }

    // create new listing 
    async function createNewListing(e) {
        e.preventDefault();

        // if the user is not logged in. 
        if (!user || !token) {
            alert("You need to be logged in to post a listing.");
            onNavigate('login');
            return;
        }

        // error check 
        if (title === "" || description === "" || location === "" || squareFeet === "" || availabilityFrom === null || availabilityTo === null) {
            alert("title, description, location, apartment size, availability information is empty!");
            return;
        }

        // build json object
        const formData = new FormData();
        formData.append("title", title);
        formData.append("description", description);
        formData.append("address", location);
        formData.append("bedrooms", rooms);
        formData.append("bathrooms", toilets);
        formData.append("squareFeet", squareFeet);
        formData.append("monthlyRent", monthlyRent);
        formData.append("availableFrom", availabilityFrom);
        formData.append("availableTo", availabilityTo);
        images.forEach((file) => formData.append("images", file));

        // call api 
        try {
            const result = await fetch(`${process.env.REACT_APP_API_URL}/api/listings`, {
                method: "POST",
                headers: { Authorization: `Bearer ${token}` },
                body: formData,
            });

            if (result.status === 401) {
                alert("Your session has expired. Please log in again.");
                onNavigate('login');
            }
            else if (!result.ok) {
                const data = await result.json();
                console.log(data);
                alert("server error: " + (data.error || result.status));
            }
            else {
                const created = await result.json();
                onNavigate('post-success', { id: created._id, title: created.title });
            }
        }
        catch (error) {
            alert("failed to post your listing: " + error);
        }
    }

    if (!user) {
        return <Unauthorized onNavigate={onNavigate} message="You need to be logged in to post a listing." />;
    }

    return (
        <div className="post-listing-container">
            <form onSubmit={createNewListing}>
                <h1>Post a new listing</h1>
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
                            <label>Availability From</label>
                            <input required type="month" value={availabilityFrom} onChange={(e) => setAvailabilityFrom(e.target.value)}></input>
                        </div>

                        <div className="individual-listing-container">
                            <label>Availability To</label>
                            <input required type="month" value={availabilityTo} onChange={(e) => setAvailabilityTo(e.target.value)}></input>
                        </div>
                    </div>

                    <div>
                        <div className="individual-listing-container">
                            <label>Listing images</label>
                            <input type="file" accept="image/*" multiple onChange={(e) => {
                                const files = Array.from(e.target.files);
                                if (files.length > 9) {
                                    alert("you can only upload 9 pictures per listing");
                                    e.target.value = "";
                                    setImages([]);
                                    return;
                                }
                                setImages(files);
                            }}></input>
                        </div>
                        <div className="image-preview-grid">
                            {userUploadImagePreviews.map((src, i) => (
                                <div className="image-preview" key={src}>
                                    <img src={src} alt={`Preview ${i + 1}`} />
                                    <button type="button" onClick={() => removeImage(i)}>Remove</button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <button type="submit">Post listing</button>
            </form>
        </div>
    )
}

export default PostListingPage;