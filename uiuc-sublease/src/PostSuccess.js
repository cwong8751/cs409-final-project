import { useState } from 'react';
import './PostSuccess.css';
import './App.css';
import { IoIosLink } from "react-icons/io";
import { IoLogoInstagram } from "react-icons/io5";
import { MdOutlineEmail } from "react-icons/md";
import { listingUrl, copyListingLink, emailListing, shareToInstagram } from './share';

function ShareItem({ icon, label, onClick, disabled }) {
    function onKeyDown(e) {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onClick();
        }
    }
    return (
        <div
            className={`share-item${disabled ? ' share-item-disabled' : ''}`}
            role="button"
            tabIndex={disabled ? -1 : 0}
            aria-disabled={disabled}
            onClick={disabled ? undefined : onClick}
            onKeyDown={disabled ? undefined : onKeyDown}
        >
            <div className='share-icon-border'>{icon}</div>
            <p>{label}</p>
        </div>
    );
}

function PostSuccessPage({ listing, onNavigate }) {
    const [status, setStatus] = useState('');
    const id = listing?.id;
    const title = listing?.title;

    function flash(msg) {
        setStatus(msg);
        setTimeout(() => setStatus(''), 2500);
    }

    async function handleCopy() {
        try {
            await copyListingLink(id);
            flash('Link copied to clipboard!');
        } catch {
            flash('Could not copy automatically. Copy the link below.');
        }
    }

    async function handleInstagram() {
        try {
            const result = await shareToInstagram(id, title);
            if (result === 'copied') flash('Link copied! Paste it into an Instagram DM or story.');
        } catch {
            flash('Could not copy automatically. Copy the link below.');
        }
    }

    return (
        <div className='post-succeed-container'>
            <h1>Your listing has been posted!</h1>
            <button type="button" onClick={() => onNavigate('home')}>Back to home</button>
            {id && (
                <button type="button" onClick={() => onNavigate('listing', id)}>View your listing</button>
            )}

            <h3>Share it to your friends</h3>
            <div className='share-listing-container'>
                <ShareItem icon={<IoIosLink />} label="Link" onClick={handleCopy} disabled={!id} />
                <ShareItem icon={<IoLogoInstagram />} label="Instagram" onClick={handleInstagram} disabled={!id} />
                <ShareItem icon={<MdOutlineEmail />} label="Email" onClick={() => emailListing(id, title)} disabled={!id} />
            </div>

            {id && <p className='share-url'>{listingUrl(id)}</p>}
            <p className='share-status' aria-live="polite">{status}</p>
        </div>
    );
}

export default PostSuccessPage;
