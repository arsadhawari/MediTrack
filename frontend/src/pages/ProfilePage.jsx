import React, { useEffect, useState } from 'react';
import { CheckCircle2, Database, RefreshCw, UserCheck, Users } from 'lucide-react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';

const DEMO_PROFILES = [
  { name: 'Arshad Khan', email: 'arshad@gmail.com', pass: 'Arshad123', role: 'Primary Account (10 Medicines, 10 Patients)', bloodGroup: 'B+' },
  { name: 'Ayesha Khan', email: 'ayesha@gmail.com', pass: 'Ayesha123', role: 'Heart & BP Care Profile', bloodGroup: 'O+' },
  { name: 'Imran Khan', email: 'imran@gmail.com', pass: 'Imran123', role: 'Recovery & Reflux Profile', bloodGroup: 'A+' }
];

export default function ProfilePage() {
  const { user, setUser, login } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    age: user?.age || '',
    bloodGroup: user?.bloodGroup || 'O+',
    phone: user?.phone || '',
    emergencyContact: user?.emergencyContact || ''
  });
  const [savedMsg, setSavedMsg] = useState('');
  const [saving, setSaving] = useState(false);
  const [switchingEmail, setSwitchingEmail] = useState('');

  useEffect(() => {
    setForm({
      name: user?.name || '',
      age: user?.age || '',
      bloodGroup: user?.bloodGroup || 'O+',
      phone: user?.phone || '',
      emergencyContact: user?.emergencyContact || ''
    });
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg('');
    try {
      const res = await api.updateMe(form);
      setUser(res.user);
      setSavedMsg('Health profile updated successfully.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Personal Health Profile</h1>
          <p>Keep your emergency contact and health metadata up to date.</p>
        </div>
      </div>

      <div className="card" style={{ maxWidth: 680 }}>
        <div className="card-header">
          <h2 className="card-title">
            <UserCheck size={18} color="var(--primary)" />
            Account & Medical Info
          </h2>
          <span className="badge badge-slate">{user?.email}</span>
        </div>

        {savedMsg && (
          <div className="alert-box alert-info" style={{ marginBottom: 16 }}>
            <CheckCircle2 size={16} />
            {savedMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="form-grid">
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input
              className="form-input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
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

          <div className="form-group">
            <label className="form-label">Phone Number</label>
            <input
              className="form-input"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>

          <div className="form-group full">
            <label className="form-label">Doctor / Emergency Contact</label>
            <input
              className="form-input"
              value={form.emergencyContact}
              onChange={(e) => setForm({ ...form, emergencyContact: e.target.value })}
              placeholder="e.g. Dr. R. Sharma (+91 98201 11223)"
            />
          </div>

          <div className="form-group full" style={{ marginTop: 6, display: 'flex', flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
            <button type="submit" className="btn btn-primary" style={{ width: 'fit-content' }} disabled={saving}>
              {saving ? 'Saving...' : 'Save Health Profile'}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ width: 'fit-content' }}
              disabled={saving}
              onClick={async () => {
                setSaving(true);
                setSavedMsg('');
                try {
                  const res = await api.seedSample();
                  setSavedMsg(res.message);
                  window.dispatchEvent(new CustomEvent('meditrack:refresh'));
                } finally {
                  setSaving(false);
                }
              }}
            >
              <Database size={15} /> Populate Sample Data
            </button>
          </div>
        </form>
      </div>

      <div className="card" style={{ maxWidth: 680, marginTop: 20 }}>
        <div className="card-header">
          <h2 className="card-title">
            <Users size={18} color="var(--primary)" />
            Available User Profiles
          </h2>
          <span className="badge badge-teal">{DEMO_PROFILES.length} Profiles</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {DEMO_PROFILES.map((prof) => {
            const isCurrent = user?.email === prof.email;
            return (
              <div
                key={prof.email}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  padding: '12px 14px',
                  borderRadius: 12,
                  border: '1px solid var(--border)',
                  background: isCurrent ? 'var(--primary-soft)' : 'var(--surface-muted)'
                }}
              >
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>
                    {prof.name}{' '}
                    <span className="badge badge-slate" style={{ marginLeft: 6 }}>
                      {prof.bloodGroup}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {prof.email} • {prof.role}
                  </div>
                </div>
                {isCurrent ? (
                  <span className="badge badge-green">Current Profile</span>
                ) : (
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    disabled={switchingEmail === prof.email}
                    onClick={async () => {
                      setSwitchingEmail(prof.email);
                      try {
                        await login(prof.email, prof.pass);
                        setSavedMsg(`Switched active profile to ${prof.name}`);
                      } finally {
                        setSwitchingEmail('');
                      }
                    }}
                  >
                    <RefreshCw size={13} />
                    {switchingEmail === prof.email ? 'Switching...' : 'Switch Profile'}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
