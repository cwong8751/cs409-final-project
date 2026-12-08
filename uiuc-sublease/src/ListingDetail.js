import { useEffect, useState } from 'react';
import { useAuth } from './AuthContext';
import './ListingDetail.css';
import { listingUrl, copyListingLink } from './share';

const formatDate = (d) => new Date(d).toLocaleDateString('en-US', { timeZone: 'UTC' });

function ListingDetailPage({ listingId: id, onNavigate }) {
    const [listing, setListing] = useState(null);
    const [error, setError] = useState('');
    const [copied, setCopied] = useState(false);

    const { user } = useAuth();

    function handleMessageSeller() {
        if (!user) {
            onNavigate('login');
            return;
        }

        if (!listing?.data?.lister) {
            setError('Unable to identify the listing owner.');
            return;
        }

        const listerId =
            typeof listing.data.lister === 'object'
            ? listing.data.lister._id
            : listing.data.lister;

        if (String(listerId) === String(user.id)) {
            return;
        }

        onNavigate('messages', {
            listingId: id,
            otherUserId: listerId,
        });
    }

    async function handleShare() {
        const url = listingUrl(id);
        if (navigator.share) {
            await navigator.share({ title: listing?.data?.title, url }).catch(() => {});
            return;
        }
        try {
            await copyListingLink(id);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            window.prompt('Copy this link:', url);
        }
    }

    useEffect(() => {
        setListing(null);
        setError("");

        async function fetchListing() {
            try {
                const res = await fetch(`${process.env.REACT_APP_API_URL}/api/listings/${id}`);
                const data = await res.json();
                if (!res.ok) throw new Error(data.error || 'Failed to load listing');
                setListing(data);
            } catch (err) {
                setError(err.message);
            }
        }

        fetchListing();
    }, [id]);

    if (error) return <p>{error}</p>;
    if (!listing) return <p>Loading...</p>;

    const listerId = typeof listing.data.lister === 'object' ? listing.data.lister?._id
        : listing.data.lister;

    const isOwnListing = user && String(user._id || user.id) === String(listerId);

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
                        <div className='listing-detail-no-images'>This listing has no images</div>
                    )}
                </div>
            </div>

            {isOwnListing ? (
                <span className="own-listing-label">Your Listing</span>
                ) : (
                <button type="button" onClick={handleMessageSeller}>
                    Message the Seller
                </button>
            )}

            <button type="button" onClick={handleShare}>
                {copied ? 'Link copied!' : 'Share'}
            </button>
        </div>
    )
}

export default ListingDetailPage;
