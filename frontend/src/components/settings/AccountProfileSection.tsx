import { useState, type ChangeEvent } from 'react';
import { Camera, Check, Edit2, Lock, X } from 'lucide-react';
import { Badge, Button, Card, Input } from '../ui';

interface AccountProfileSectionProps {
  onDirty: () => void;
  onToast: (msg: string) => void;
}

export function AccountProfileSection({ onDirty, onToast }: AccountProfileSectionProps) {
  const [editing, setEditing] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [fullName, setFullName] = useState('Dr. Elena Vance');
  const [email, setEmail] = useState('elena.vance@synmedix.org');
  const [phone, setPhone] = useState('+1 (212) 555-0192');
  const [designation, setDesignation] = useState('Chief Supply Chain Officer');
  const [department, setDepartment] = useState('Clinical Operations');
  const [error, setError] = useState('');

  const handleAvatarChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setAvatarUrl(url);
    onDirty();
    onToast('Profile picture updated (preview).');
  };

  const handleSave = () => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (phone.replace(/\D/g, '').length < 7) {
      setError('Please enter a valid phone number.');
      return;
    }
    setError('');
    setEditing(false);
    onDirty();
    onToast('Personal profile information updated.');
  };

  return (
    <Card padding="1.5rem">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
        <div>
          <div className="metric-label">User Identity</div>
          <h2 className="section-heading" style={{ marginTop: '0.2rem' }}>Account &amp; Profile</h2>
        </div>
        {!editing ? (
          <Button size="sm" variant="secondary" onClick={() => setEditing(true)}>
            <Edit2 size={14} /> Edit Profile
          </Button>
        ) : (
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <Button size="sm" variant="secondary" onClick={() => { setEditing(false); setError(''); }}>
              <X size={14} /> Cancel
            </Button>
            <Button size="sm" variant="primary" onClick={handleSave}>
              <Check size={14} /> Save Profile
            </Button>
          </div>
        )}
      </div>

      {error && (
        <div style={{ padding: '0.6rem 0.85rem', borderRadius: '8px', backgroundColor: 'rgba(255,128,107,0.16)', color: '#B8321F', fontSize: '0.8rem', fontWeight: 600, marginBottom: '1rem' }}>
          {error}
        </div>
      )}

      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <div
          style={{
            width: '64px',
            height: '64px',
            borderRadius: '16px',
            backgroundColor: 'var(--color-midnight-ink)',
            color: 'var(--color-luminous-mint)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.25rem',
            fontWeight: 700,
            overflow: 'hidden',
          }}
        >
          {avatarUrl ? <img src={avatarUrl} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : 'EV'}
        </div>
        <div>
          <label
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              padding: '0.4rem 0.75rem',
              borderRadius: '8px',
              border: '1px solid var(--color-border)',
              backgroundColor: 'var(--color-bg-muted)',
              fontSize: '0.8rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <Camera size={14} /> Change Picture
            <input type="file" accept="image/*" onChange={handleAvatarChange} style={{ display: 'none' }} />
          </label>
          <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginTop: '0.35rem' }}>
            Account created: 2025-11-12 • Last login: Today, 15:42
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.9rem' }}>
        <Input label="Full Name" value={fullName} disabled={!editing} onChange={(e) => setFullName(e.target.value)} />
        <Input label="Email Address" type="email" value={email} disabled={!editing} onChange={(e) => setEmail(e.target.value)} />
        <Input label="Phone Number" value={phone} disabled={!editing} onChange={(e) => setPhone(e.target.value)} />
        <Input label="Job Designation" value={designation} disabled={!editing} onChange={(e) => setDesignation(e.target.value)} />
        <Input label="Department" value={department} disabled={!editing} onChange={(e) => setDepartment(e.target.value)} />
        <div>
          <div style={{ fontSize: '0.8125rem', fontWeight: 600, marginBottom: '0.35rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
            Organization <Lock size={12} color="var(--color-text-secondary)" />
          </div>
          <div style={{ padding: '0.55rem 0.85rem', borderRadius: '10px', backgroundColor: 'var(--color-bg-muted)', fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>
            SYNMEDIX Regional Health Network
          </div>
        </div>
        <div>
          <div style={{ fontSize: '0.8125rem', fontWeight: 600, marginBottom: '0.35rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
            Assigned Facility <Lock size={12} color="var(--color-text-secondary)" />
          </div>
          <div style={{ padding: '0.55rem 0.85rem', borderRadius: '10px', backgroundColor: 'var(--color-bg-muted)', fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>
            Metro General Hospital (FAC-101)
          </div>
        </div>
      </div>

      <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
        <Badge variant="neutral">Protected fields require System Administrator authorization</Badge>
      </div>
    </Card>
  );
}
