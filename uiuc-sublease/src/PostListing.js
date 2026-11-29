import React from "react";
import { useState } from "react";
import './PostListing.css';

function PostListingPage() {
    return (
        <div className="post-listing-container">
            <form >
                <div className="post-listing-form">
                    <div className="post-listing-left">
                        <div className="individual-listing-container">
                            <label>Sublease Title</label>
                            <input type="text" placeholder="e.g. Garden View Apartments"></input>
                        </div>

                        <div className="individual-listing-container">
                            <label>Sublease description</label>
                            <input type="text" placeholder="Describe the space."></input>
                        </div>

                        <div className="individual-listing-container">
                            <label>Location</label>
                            <input type="text" placeholder="Street addresss or neighborhood"></input>
                        </div>

                        <div className="individual-listing-container">
                            <label>Number of rooms</label>
                            <input type="select"></input>
                        </div>

                        <div className="individual-listing-container">
                            <label>Number of Toilets</label>
                            <input type="select"></input>
                        </div>

                        <div className="individual-listing-container">
                            <label>Square feet</label>
                            <input type="number"></input>
                        </div>

                        <div className="individual-listing-container">
                            <label>Monthly rent</label>
                            <input type="number"></input>
                        </div>

                        <div className="individual-listing-container">
                            <label>Availability</label>
                            <input type="datetime-local"></input>
                            <input type="datetime-local"></input>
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