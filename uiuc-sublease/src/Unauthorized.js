import './Unauthorized.css';

// when the user isnt authorized to visit the page
function Unauthorized({ onNavigate, message = 'You need to be logged in to view this page.' }) {
    return (
        <div className="unauthorized-container">
            <h1>Unauthorized</h1>
            <p>{message}</p>
        </div>
    );
}

export default Unauthorized;
