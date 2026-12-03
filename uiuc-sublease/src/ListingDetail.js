import { useEffect, useState } from 'react';
import './ListingDetail.css';
import { useParams } from 'react-router-dom';

const formatDate = (d) => new Date(d).toLocaleDateString('en-US', { timeZone: 'UTC' });

function ListingDetailPage() {
    const { id } = useParams();
    const [listing, setListing] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        setListing(null);
        setError("");

        async function fetchListing() {
            try {
                const res = await fetch(`http://localhost:5001/api/listings/${id}`);
                const data = await res.json();
                if (!res.ok) throw new Error(data.message || 'Failed to load listing');
                setListing(data);
            } catch (err) {
                setError(err.message);
            }
        }

        fetchListing();
    }, [id]);

    if (error) return <p>{error}</p>;
    if (!listing) return <p>Loading...</p>;

    return (
        <div className='listing-detail-container'>
            <div className='listing-detail-grid'>
                <div >
                    <h1>{listing.data.title}</h1>
                    <p>{listing.data.description}</p>
                    <p>{listing.data.address}</p>

                    <table>
                        <thead>
                            <tr>
                            <th>
                                Rooms
                            </th>
                            <th>
                                Toilets
                            </th>
                            <th>
                                Square feet
                            </th>
                            <th>
                                Monthly Rent
                            </th>
                            <th>
                                Availability
                            </th>
                        </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>{listing.data.bedrooms === 0 ? 'Studio' : listing.data.bedrooms}</td>
                                <td>{listing.data.bathrooms}</td>
                                <td>{listing.data.squareFeet != null ? `${listing.data.squareFeet} sqft` : 'N/A'}</td>
                                <td>
                                    ${listing.data.monthlyRent}/month
                                    {listing.data.utilitiesIncluded && ' (utilities included)'}
                                </td>
                                <td>{formatDate(listing.data.availableFrom)} - {formatDate(listing.data.availableTo)}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                <div className='listing-detail-image-grid'>
                    {listing.data.images?.length > 0 ? (
                        listing.data.images.map((img) => (
                            <img key={img._id} src={img.url} alt={img.caption || listing.data.title} />
                        ))
                    ) : (
                        <img src='https://placehold.co/400' alt='No photos available' />
                    )}
                </div>
            </div>

            <button>Message the Seller</button>
        </div>
    )
}

export default ListingDetailPage;
