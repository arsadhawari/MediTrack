import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Activity } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    age: '25',
    bloodGroup: 'O+',
    phone: ''
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await register(form);
      navigate('/');
    } catch (err) {
      setError(err.message || 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <section className="auth-showcase">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 36 }}>
            <div className="brand-icon">
              <Activity size={24} />
            </div>
            <div>
              <div style={{ fontSize: '1.35rem', fontWeight: 700 }}>MediTrack</div>
              <div style={{ fontSize: '0.85rem', opacity: 0.8 }}>Personal Medicine & Health Reminder System</div>
            </div>
          </div>
          <h1 style={{ fontSize: '2.2rem', lineHeight: 1.2, marginBottom: 14 }}>
            Build a safer, smarter daily medication routine.
          </h1>
          <p style={{ fontSize: '1rem', opacity: 0.88, maxWidth: 460 }}>
            Create your personal health account to add medicines, set daily reminder schedules,
            track tablet counts, and keep a complete adherence log.
          </p>
        </div>
        <div style={{ fontSize: '0.84rem', opacity: 0.8 }}>
          Already have demo access? Sign in with arshad@gmail.com.
        </div>
      </section>

      <section className="auth-form-panel">
        <div className="auth-card">
          <h2 style={{ margin: '0 0 6px', fontSize: '1.5rem' }}>Create Account</h2>
          <p style={{ margin: '0 0 20px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Start organizing your personal medicine schedule
          </p>

          {error && (
            <div className="alert-box alert-error" style={{ marginBottom: 16 }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="form-grid">
            <div className="form-group full">
              <label className="form-label">Full Name *</label>
              <input
                className="form-input"
                placeholder="e.g. Arshad Khan"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>

            <div className="form-group full">
              <label className="form-label">Email Address *</label>
              <input
                type="email"
                className="form-input"
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>

            <div className="form-group full">
              <label className="form-label">Password (min 6 characters) *</label>
              <input
                type="password"
                minLength={6}
                className="form-input"
                placeholder="Create a password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Age</label>
              <input
                type="number"
                className="form-input"
                value={form.age}
                onChange={(e) => setForm({ ...form, age: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Blood Group</label>
              <select
                className="form-select"
                value={form.bloodGroup}
                onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}
              >
                {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                  <option key={bg}>{bg}</option>
                ))}
              </select>
            </div>

            <div className="form-group full">
              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: '100%', padding: '11px 16px' }}
                disabled={submitting}
              >
                {submitting ? 'Creating Account...' : 'Register & Continue'}
              </button>
            </div>
          </form>

          <p style={{ textAlign: 'center', margin: '18px 0 0', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>
              Sign In
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}
