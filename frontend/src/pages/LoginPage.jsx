import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Activity, Bell, CheckCircle2, Package, ShieldCheck, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('arshad@gmail.com');
  const [password, setPassword] = useState('Arshad123');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (demoEmail = 'arshad@gmail.com', demoPass = 'Arshad123') => {
    setEmail(demoEmail);
    setPassword(demoPass);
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

          <h1 style={{ fontSize: '2.3rem', lineHeight: 1.2, marginBottom: 16 }}>
            Stay on top of every dose, stock refill, and daily routine.
          </h1>
          <p style={{ fontSize: '1.02rem', opacity: 0.88, maxWidth: 480, marginBottom: 32 }}>
            One centralized platform to manage multiple medicines, receive scheduled reminders,
            monitor tablet stock before it runs out, and track your medication history.
          </p>

          <div style={{ display: 'grid', gap: 14, maxWidth: 460 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <Bell size={20} color="#5eead4" />
              <span>Smart morning, afternoon, evening & bedtime reminders</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <Package size={20} color="#5eead4" />
              <span>Automatic stock deduction & low-stock refill alerts</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <CheckCircle2 size={20} color="#5eead4" />
              <span>Taken vs. missed medication adherence timeline</span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.84rem', opacity: 0.8 }}>
          <ShieldCheck size={16} />
          <span>Pre-loaded demo profile ready for immediate testing</span>
        </div>
      </section>

      <section className="auth-form-panel">
        <div className="auth-card">
          <h2 style={{ margin: '0 0 6px', fontSize: '1.5rem' }}>Welcome back</h2>
          <p style={{ margin: '0 0 20px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Sign in to view today&apos;s medicines and reminders
          </p>

          <div
            className="alert-box alert-info"
            style={{ marginBottom: 18, flexDirection: 'column', alignItems: 'stretch', gap: 8 }}
          >
            <div style={{ fontSize: '0.8rem', fontWeight: 600 }}>
              Quick-Fill Pre-Seeded Profiles:
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => fillDemo('arshad@gmail.com', 'Arshad123')}
              >
                <Sparkles size={12} /> Arshad (arshad@gmail.com)
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => fillDemo('ayesha@gmail.com', 'Ayesha123')}
              >
                Ayesha (ayesha@gmail.com)
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => fillDemo('imran@gmail.com', 'Imran123')}
              >
                Imran (imran@gmail.com)
              </button>
            </div>
          </div>

          {error && (
            <div className="alert-box alert-error" style={{ marginBottom: 16 }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                className="form-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                type="password"
                className="form-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', padding: '11px 16px', marginTop: 4 }}
              disabled={submitting}
            >
              {submitting ? 'Signing in...' : 'Sign In to MediTrack'}
            </button>
          </form>

          <p style={{ textAlign: 'center', margin: '18px 0 0', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
            New to MediTrack?{' '}
            <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 600 }}>
              Create an account
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}
