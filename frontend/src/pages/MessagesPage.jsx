import React, { useEffect, useState } from 'react';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export default function MessagesPage() {
  const [contacts, setContacts] = useState([]);
  const [messages, setMessages] = useState([]);
  const [selected, setSelected] = useState(null);
  const [messageText, setMessageText] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const token = localStorage.getItem('token');

  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };

  async function loadData() {
    try {
      setLoading(true);
      setError('');

      const [contactRes, messageRes] = await Promise.all([
        fetch(`${API}/messages/contacts`, { headers }),
        fetch(`${API}/messages`, { headers }),
      ]);

      if (!contactRes.ok || !messageRes.ok) {
        throw new Error('Unable to load contacts or messages.');
      }

      const contactData = await contactRes.json();
      const messageData = await messageRes.json();

      setContacts(contactData.contacts || []);
      setMessages(messageData.items || []);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const conversation = selected
    ? messages.filter((msg) => {
        const senderId = msg.sender?._id;
        const recipientId = msg.recipient?._id;

        return (
          (senderId === selected.user._id ||
            recipientId === selected.user._id)
        );
      })
    : [];

  async function sendMessage(e) {
    e.preventDefault();

    if (!messageText.trim() || !selected) return;

    try {
      const response = await fetch(`${API}/messages`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          recipientId: selected.user._id,
          propertyId: selected.property?._id,
          body: messageText.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Message could not be sent.');
      }

      setMessages((prev) => [...prev, data.message]);
      setMessageText('');

    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) {
    return <div className="p-6">Loading contacts...</div>;
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">

      <h1 className="text-2xl font-bold mb-2">
        Messages & Contacts
      </h1>

      <p className="text-gray-500 mb-6">
        Connect with property owners and tenants.
      </p>

      {error && (
        <p className="text-red-600 mb-4">{error}</p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

        {/* CONTACTS LIST */}

        <div className="bg-white rounded-xl shadow p-4">

          <h2 className="font-bold text-lg mb-4">
            My Contacts ({contacts.length})
          </h2>

          {contacts.length === 0 ? (
            <p className="text-gray-500 text-sm">
              No contacts available.
              Create an enquiry to connect with someone.
            </p>
          ) : (
            contacts.map((contact) => (
              <button
                key={contact.user._id}
                onClick={() => setSelected(contact)}
                className={`w-full text-left p-3 mb-2 rounded-lg border
                  ${
                    selected?.user._id === contact.user._id
                      ? 'bg-blue-50 border-blue-500'
                      : 'hover:bg-gray-50 border-gray-200'
                  }`}
              >
                <div className="flex items-center gap-3">

                  <div className="w-10 h-10 rounded-full bg-blue-100
                    flex items-center justify-center font-bold text-blue-700">
                    {contact.user.name?.charAt(0).toUpperCase()}
                  </div>

                  <div>
                    <p className="font-semibold">
                      {contact.user.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {contact.user.email}
                    </p>
                    <p className="text-xs text-gray-400">
                      {contact.user.phone || 'No phone number'}
                    </p>
                  </div>

                </div>
              </button>
            ))
          )}

        </div>

        {/* CHAT SECTION */}

        <div className="md:col-span-2 bg-white rounded-xl shadow p-4">

          {!selected ? (
            <div className="h-80 flex items-center justify-center
              text-gray-400">
              Select a contact to start messaging.
            </div>
          ) : (
            <>
              <div className="border-b pb-4 mb-4">
                <h2 className="font-bold text-lg">
                  {selected.user.name}
                </h2>
                <p className="text-sm text-gray-500">
                  {selected.user.email}
                </p>
              </div>

              <div className="h-80 overflow-y-auto space-y-3 mb-4">

                {conversation.map((msg) => (
                  <div
                    key={msg._id}
                    className={`flex ${
                      msg.sender?._id ===
                      JSON.parse(localStorage.getItem('user') || '{}')._id
                        ? 'justify-end'
                        : 'justify-start'
                    }`}
                  >
                    <div className="bg-blue-100 rounded-xl p-3 max-w-xs">
                      <p>{msg.body}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {new Date(msg.createdAt).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}

                {conversation.length === 0 && (
                  <p className="text-center text-gray-400">
                    No messages yet.
                  </p>
                )}

              </div>

              <form onSubmit={sendMessage}
                className="flex gap-2">

                <input
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  placeholder="Type your message..."
                  className="flex-1 border rounded-lg px-4 py-3"
                />

                <button
                  type="submit"
                  className="bg-blue-600 text-white px-6 rounded-lg"
                >
                  Send
                </button>

              </form>
            </>
          )}

        </div>

      </div>
    </div>
  );
}