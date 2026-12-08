
import React, { useEffect, useState } from 'react';
import { useAuth } from './AuthContext';
import './Messages.css';

const API = `${process.env.REACT_APP_API_URL}/api`;

function getId(value) {
  return String(value?._id || value?.id || value || '');
}

function Messages({ initialConversation, onNavigate }) {
  const { user, token } = useAuth();
  const myId = getId(user);

  const [messages, setMessages] = useState([]);
  const [selected, setSelected] = useState(null);
  const [conversation, setConversation] = useState([]);
  const [listing, setListing] = useState(null);
  const [content, setContent] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!token) return;

    fetch(`${API}/messages`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(async res => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to load messages');
        return data;
      })
      .then(setMessages)
      .catch(err => setError(err.message));
  }, [token]);

  const conversations = [];

  for (const message of messages) {
    const other = getId(message.sender) === myId
      ? message.receiver
      : message.sender;

    const otherUserId = getId(other);
    const listingId = getId(message.listing);

    if (!conversations.some(c =>
      c.listingId === listingId && c.otherUserId === otherUserId
    )) {
        conversations.push({
            listingId,
            otherUserId,
            name: other?.firstName
                ? `${other.firstName} ${other.lastName || ''}`.trim()
                : 'Listing owner',
            title: message.listing?.title || 'Apartment listing',
            preview: message.content,
            unread: messages.some(m => {
                const mOtherId =
                getId(m.sender) === myId
                    ? getId(m.receiver)
                    : getId(m.sender);

                return (
                getId(m.listing) === listingId &&
                mOtherId === otherUserId &&
                getId(m.receiver) === myId &&
                m.read === false
                );
            })
        });
    }
  }

  if (selected && !conversations.some(c =>
    c.listingId === selected.listingId &&
    c.otherUserId === selected.otherUserId
  )) {
    conversations.unshift({
      ...selected,
      title: listing?.title || selected.title,
      preview: 'Start a conversation'
    });
  }

  useEffect(() => {
    if (initialConversation?.listingId && initialConversation?.otherUserId) {
      setSelected({
        listingId: String(initialConversation.listingId),
        otherUserId: String(initialConversation.otherUserId),
        name: 'Listing owner',
        title: 'Apartment listing'
      });
    }
  }, [initialConversation]);

  // fetch apartment information for the selected convo
  useEffect(() => {
    if (!selected) {
      setListing(null);
      return;
    }

    let cancelled = false;
    setListing(null);

    fetch(`${API}/listings/${selected.listingId}`)
      .then(async res => {
        const data = await res.json();
        if (!res.ok) throw new Error('Failed to load listing');
        return data.data;
      })
      .then(data => {
        if (!cancelled) setListing(data);
      })
      .catch(err => {
        if (!cancelled) setError(err.message);
      });

    return () => { cancelled = true; };
    // citation https://react.dev/reference/eslint-plugin-react-hooks/lints/exhaustive-deps
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected?.listingId]);

  // fetch messages in selected convo
  useEffect(() => {
    if (!selected || !token) return;

    let cancelled = false;
    setConversation([]);

    fetch(
      `${API}/messages/conversation/${selected.listingId}/${selected.otherUserId}`,
      { headers: { Authorization: `Bearer ${token}` } }
    )
      .then(async res => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to load conversation');
        return data;
      })
      .then(data => {
        if (!cancelled) setConversation(data);
      })
      .catch(err => {
        if (!cancelled) setError(err.message);
      });

    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected?.listingId, selected?.otherUserId, token]);

  // marks received messages as read after opening
    useEffect(() => {
    if (!selected || !token) return;

    let cancelled = false;

    async function markAsRead() {
        try {
        const res = await fetch(
            `${API}/messages/conversation/${selected.listingId}/${selected.otherUserId}/read`,
            {
            method: 'PATCH',
            headers: {
                Authorization: `Bearer ${token}`
            }
            }
        );

        const data = await res.json();

        if (!res.ok) {
        throw new Error(data.error || 'Failed to mark messages as read');
        }

        if (cancelled) return;

        setMessages(prev =>
            prev.map(m => {
            const isInConversation =
                getId(m.listing) === selected.listingId &&
                getId(m.sender) === selected.otherUserId &&
                getId(m.receiver) === myId;

            return isInConversation ? { ...m, read: true } : m;
            })
        );

        window.dispatchEvent(new Event('messagesRead'));
        } catch (err) {
        console.error('Failed to mark messages as read:', err);
        }
    }

    markAsRead();

    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selected,selected?.listingId, selected?.otherUserId, token, myId]);

async function sendMessage(e) {
    e.preventDefault();
    if (!content.trim() || !selected || sending) return;

    setSending(true);
    setError('');

    try {
      const res = await fetch(`${API}/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          listingId: selected.listingId,
          receiverId: selected.otherUserId,
          content: content.trim()
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to send message');

      setConversation(prev => [...prev, data]);
      setMessages(prev => [data, ...prev]);
      setContent('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  if (!user || !token) {
    return (
      <div className="messages-container">
        <div className="messages-empty">
          <h2>Log in to view your messages</h2>
          <button onClick={() => onNavigate('login')}>Log In</button>
        </div>
      </div>
    );
  }

  return (
    <div className="messages-container">
      <h1>Messages</h1>
      {error && <p className="messages-error">{error}</p>}

      {!selected && conversations.length === 0 ? (
        <div className="messages-empty">
          <h2>No messages yet</h2>
          <p>
            Interested in an apartment? Browse listings and
            message a seller to start a conversation.
          </p>
          <button onClick={() => onNavigate('browse')}>
            Browse Listings
          </button>
        </div>
      ) : (
        <div className="messages-layout">
          <aside className="messages-sidebar">
            <h3>Conversations</h3>
            {conversations.map(c => (
                <button
                    key={`${c.listingId}-${c.otherUserId}`}
                    className={
                    'conversation-item' +
                    (selected?.listingId === c.listingId &&
                    selected?.otherUserId === c.otherUserId
                        ? ' active' : '') +
                    (c.unread ? ' unread' : '')
                    }
                    onClick={() => setSelected(c)}
                >
                    <div className="conversation-name-row">
                    <strong>{c.name}</strong>
                    {c.unread && <span className="unread-dot" />}
                    </div>
                    <span>{c.title}</span>
                    <small>{c.preview}</small>
                </button>
            ))}
          </aside>

          <section className="messages-main">
            {selected ? (
              <>
                <div className="messages-listing">
                  {listing?.images?.[0]?.url && (
                    <img
                      src={listing.images[0].url}
                      alt={listing.title}
                    />
                  )}
                  <div>
                    <h2>{listing?.title || selected.title}</h2>
                    {listing && (
                      <>
                        <p>{listing.address}</p>
                        <p>${listing.monthlyRent}/month</p>
                        <p className="messages-description">
                          {listing.description}
                        </p>
                      </>
                    )}
                    <small>Conversation with {selected.name}</small>
                  </div>
                </div>

                <div className="messages-history">
                  {conversation.length === 0 && (
                    <div className="conversation-empty">
                      <h3>Start the conversation</h3>
                      <p>
                        Ask about availability, move-in dates,
                        or anything else about this apartment.
                      </p>
                    </div>
                  )}

                  {conversation.map(message => (
                    <div
                      key={message._id}
                      className={
                        'message-bubble ' +
                        (getId(message.sender) === myId
                          ? 'mine' : 'theirs')
                      }
                    >
                      {message.content}
                    </div>
                  ))}
                </div>

                <form className="messages-compose" onSubmit={sendMessage}>
                  <input
                    value={content}
                    onChange={e => setContent(e.target.value)}
                    placeholder="Write a message..."
                    maxLength={2000}
                    required
                  />
                  <button type="submit" disabled={sending}>
                    {sending ? 'Sending...' : 'Send'}
                  </button>
                </form>
              </>
            ) : (
              <div className="conversation-empty">
                <h3>Select a conversation</h3>
                <p>Choose a message from the sidebar to continue chatting.</p>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

export default Messages;
