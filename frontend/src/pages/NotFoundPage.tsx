import { useNavigate } from 'react-router-dom';
import { Button, Card } from '../components/ui';

export function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <Card style={{ maxWidth: '520px', margin: '3rem auto', textAlign: 'center', padding: '2.5rem' }}>
      <div className="metric-label" style={{ marginBottom: '0.5rem' }}>404 — Route Not Found</div>
      <h1 className="page-title" style={{ marginBottom: '0.75rem' }}>Page Unavailable</h1>
      <p style={{ color: 'var(--color-text-secondary)', marginBottom: '1.5rem' }}>
        The requested SYNMEDIX module could not be located.
      </p>
      <Button onClick={() => navigate('/dashboard')}>Return to Command Center</Button>
    </Card>
  );
}
