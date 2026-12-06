import './PostSuccess.css';
import './App.css';
import { IoIosLink } from "react-icons/io";
import { IoLogoInstagram } from "react-icons/io5";
import { MdOutlineEmail } from "react-icons/md";

function PostSuccessPage({ onNavigate }) {
    return (
        <div className='post-succeed-container'>
            <h1>Your listing has been posted!</h1>
            <button type="button" onClick={() => onNavigate('home')}>Back to home</button>

            <h3>Share it to your friends</h3>
            <div className='share-listing-container'>
                <div className='share-item'>
                    <div className='share-icon-border'>
                        <IoIosLink />
                    </div>
                    <p>Link</p>
                </div>

                <div className='share-item'>
                    <div className='share-icon-border'>
                        <IoLogoInstagram />
                    </div>
                    <p>Instagram</p>
                </div>

                <div className='share-item'>
                    <div className='share-icon-border'>
                        <MdOutlineEmail />
                    </div>
                    <p>Email</p>
                </div>
            </div>
        </div>
    );
}

export default PostSuccessPage;
