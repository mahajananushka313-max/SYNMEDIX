
import { useState, type FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { authService } from '../services/authService';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';

export function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (authService.getSession()) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = await authService.signIn(email.trim(), password);

      if (!result.ok) {
        setError(result.error || 'Unable to sign in. Please try again.');
        return;
      }

      navigate('/dashboard', { replace: true });
    } catch {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.5rem',
        background: 'var(--color-bg-main)',
      }}
    >
      <div style={{ width: '100%', maxWidth: '430px' }}>
        <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
          <div
            style={{
              fontSize: '1.8rem',
              fontWeight: 800,
              letterSpacing: '0.06em',
              color: 'var(--color-midnight-ink)',
            }}
          >
            SYNMEDIX
          </div>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem' }}>
            Intelligent Healthcare Supply Chain Management
          </p>
        </div>

        <Card padding="2rem">
          <h1
            style={{
              fontSize: '1.45rem',
              fontWeight: 700,
              margin: '0 0 0.4rem',
              color: 'var(--color-text-primary)',
            }}
          >
            Welcome back
          </h1>

          <p
            style={{
              margin: '0 0 1.5rem',
              fontSize: '0.875rem',
              color: 'var(--color-text-secondary)',
            }}
          >
            Sign in to access your SYNMEDIX workspace.
          </p>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <Input
              id="email"
              label="Email address"
              type="email"
              placeholder="you@hospital.com"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />

            <Input
              id="password"
              label="Password"
              type="password"
              placeholder="Enter your password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />

            {error && (
              <div
                role="alert"
                style={{
                  padding: '0.75rem',
                  borderRadius: '8px',
                  backgroundColor: 'rgba(220, 70, 70, 0.08)',
                  color: 'var(--color-soft-coral)',
                  fontSize: '0.85rem',
                }}
              >
                {error}
              </div>
            )}

            <Button type="submit" size="lg" isLoading={loading} style={{ width: '100%', marginTop: '0.5rem' }}>
              Sign In
            </Button>
          </form>
        </Card>

        <p
          style={{
            textAlign: 'center',
            marginTop: '1.5rem',
            fontSize: '0.75rem',
            color: 'var(--color-text-secondary)',
          }}
        >
          Secure access powered by Supabase Authentication
        </p>
      </div>
    </main>
  );
}

export default LoginPage;
