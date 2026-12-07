import './Welcome.css';
import { useAuth } from './AuthContext';

function WelcomePage({ onNavigate }) {
    const { user, logout, isUserLoggedIn } = useAuth();

    return (
        <div className='welcome-container'>
            <div>
                <h1>Welcome to UIUC Sublease</h1>
                <p>Find your next home near campus.</p>
                <div className='button-container' >
                    {!user ? (
                        <><button
                            type="button"
                            onClick={() => onNavigate('login')}
                        >
                            Log In
                        </button>
                            <button
                                type="button"
                                onClick={() => onNavigate('register')}
                            >
                                Sign Up
                            </button></>
                    ) : null}
                </div>
            </div>
        </div>
    )
}

export default WelcomePage;