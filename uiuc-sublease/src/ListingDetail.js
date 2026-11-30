import './ListingDetail.css';

function ListingDetailPage() {
    return (
        <div className='listing-detail-container'>
            <div className='listing-detail-grid'>
                <div >
                    <h1>Sublease Title</h1>
                    <p>Sublease description</p>
                    <p>Location</p>

                    <table>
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
                        <tr>
                            <td>1</td>
                            <td>1</td>
                            <td>500 sqft</td>
                            <td>500 usd/month</td>
                            <td>05/05/2025 - 05/05/2026</td>
                        </tr>
                    </table>
                </div>
                <div className='listing-detail-image-grid'>
                    <img src='https://placehold.co/400' />
                    <img src='https://placehold.co/400' />
                    <img src='https://placehold.co/400' />
                    <img src='https://placehold.co/400' />
                    <img src='https://placehold.co/400' />
                    <img src='https://placehold.co/400' />
                </div>
            </div>

            <button>Message the Seller</button>
        </div>
    )
}

export default ListingDetailPage;
