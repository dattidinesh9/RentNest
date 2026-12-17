import { useState } from 'react';
import api from "../services/api.js";
export default function ChangeCredentials() {
  const [form, setForm] = useState({
    currentPassword: '',
    newEmail: '',
    newPassword: ''
  });

  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const { data } = await api.put(
        '/auth/change-credentials',
        form
      );

      setMessage(data.message);

      setForm({
        currentPassword: '',
        newEmail: '',
        newPassword: ''
      });
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        'Something went wrong'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto p-6">
      <h2 className="text-2xl font-bold mb-5">
        Change Email & Password
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="password"
          name="currentPassword"
          placeholder="Current Password"
          value={form.currentPassword}
          onChange={handleChange}
          required
          className="w-full border p-3 rounded"
        />

        <input
          type="email"
          name="newEmail"
          placeholder="New Email"
          value={form.newEmail}
          onChange={handleChange}
          required
          className="w-full border p-3 rounded"
        />

        <input
          type="password"
          name="newPassword"
          placeholder="New Password (8 characters minimum)"
          value={form.newPassword}
          onChange={handleChange}
          minLength={8}
          required
          className="w-full border p-3 rounded"
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white p-3 rounded"
        >
          {loading ? 'Updating...' : 'Update Credentials'}
        </button>
      </form>

      {message && (
        <p className="mt-4">{message}</p>
      )}
    </div>
  );
}