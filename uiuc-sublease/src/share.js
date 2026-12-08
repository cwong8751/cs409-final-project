// citation https://medium.com/@himanshumirwal/building-a-social-media-share-component-in-react-next-js-76a1dfbe144a


// share with link 
export function listingUrl(id) {
    return `${window.location.origin}/?listing=${id}`;
}

export async function copyListingLink(id) {
    await navigator.clipboard.writeText(listingUrl(id));
}

// copy listing 
export function emailListing(id, title) {
    const subject = encodeURIComponent(`Sublease: ${title || 'check out this listing'}`);
    const body = encodeURIComponent(`Check out this sublease listing:\n\n${listingUrl(id)}`);
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
}

// use native share 
export async function shareToInstagram(id, title) {
    const url = listingUrl(id);
    if (navigator.share) {
        try {
            await navigator.share({ title, url });
            return 'shared';
        } catch {
            return 'cancelled';
        }
    }
    await navigator.clipboard.writeText(url);
    window.open('https://www.instagram.com/direct/inbox/', '_blank', 'noopener');
    return 'copied';
}
