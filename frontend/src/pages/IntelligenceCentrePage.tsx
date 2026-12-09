import { useMemo, useState, type FormEvent } from 'react';
import { Send, Sparkles } from 'lucide-react';
import { AiIndicator, Badge, Button, Card, Input } from '../components/ui';
import { apiService } from '../services/api';
import { expiryService } from '../services/expiryService';
import { procurementService } from '../services/procurementService';
import { redistributionService } from '../services/redistributionService';
import { stockoutService } from '../services/stockoutService';

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  source?: string;
}

const SAMPLE_QUESTIONS = [
  'Which medicines are most likely to run out this week?',
  'Which facilities currently have transferable surplus?',
  'Show medicines approaching expiry.',
  'What happens if medicine demand increases by 30%?',
];

export function IntelligenceCentrePage() {
  const stockouts = useMemo(
    () => stockoutService.evaluate({ criticalDays: 5, highDays: 10, moderateDays: 20 }),
    []
  );
  const expiries = useMemo(() => expiryService.analyze(14), []);
  const redistributions = useMemo(() => redistributionService.computeRecommendations(14), []);
  const procurements = useMemo(() => procurementService.getRecommendations(), []);

  const [query, setQuery] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiResult, setAiResult] = useState<{
    actual_data: { medicine_id: string; facility_id: string; predicted_daily: number; potential_shortage_date: string | null };
    ai_explanation: string;
    model_used: string;
  } | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'init-1',
      sender: 'assistant',
      text: 'SYNMEDIX Intelligence Assistant online. Ask about stockout risks, transferable surplus, expiry exposure, or what-if demand scenarios.',
      source: 'Live Network Telemetry',
    },
  ]);

  const answerQuery = (qText: string) => {
    const q = qText.toLowerCase();
    let reply = '';
    let source = '';

    if (q.includes('run out') || q.includes('shortage') || q.includes('critical')) {
      const critical = stockouts.filter((s) => s.riskTier === 'Critical' || s.riskTier === 'High');
      reply =
        critical.length === 0
          ? 'No medicines are currently projected to run out within the high-risk window.'
          : critical
              .map((c) => `${c.medicineName} at ${c.facilityName} (${c.daysRemaining}d remaining, ${c.usableStock} units)`)
              .join('; ');
      source = `stockoutService (${critical.length} flagged records)`;
    } else if (q.includes('surplus') || q.includes('redistribut')) {
      reply =
        redistributions.length === 0
          ? 'No transferable surplus matches found under current safety-stock constraints.'
          : redistributions
              .map(
                (r) =>
                  `${r.sourceFacilityName} can transfer ${r.recommendedQty} units of ${r.medicineName} to ${r.destFacilityName} (Score ${r.score}/100)`
              )
              .join('; ');
      source = `redistributionService (${redistributions.length} feasible matches)`;
    } else if (q.includes('expir')) {
      const atRisk = expiries.filter((e) => e.category !== 'Safe (>60 Days)');
      reply =
        atRisk.length === 0
          ? 'No batches are currently within the 60-day expiry watch window.'
          : atRisk
              .map((b) => `${b.batchId} (${b.medicineName} at ${b.facilityName}): ${b.quantity} units, ${b.daysRemaining}d left`)
              .join('; ');
      source = `expiryService (${atRisk.length} at-risk batches)`;
    } else if (q.includes('30%') || q.includes('increase') || q.includes('demand')) {
      const top = stockouts[0];
      const newDays = top ? Math.round((top.usableStock / (top.predictedDailyConsumption * 1.3)) * 10) / 10 : 0;
      reply = top
        ? `Under a +30% demand surge, ${top.medicineName} at ${top.facilityName} drops from ${top.daysRemaining} days to ${newDays} days of coverage.`
        : 'No active inventory records available for simulation.';
      source = 'Deterministic Demand Sensitivity';
    } else {
      reply = `Network summary: ${stockouts.filter((s) => s.riskTier === 'Critical').length} critical stockouts, ${
        redistributions.length
      } redistribution matches, and ${procurements.length} procurement drafts.`;
      source = 'SYNMEDIX Aggregated Services';
    }

    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, sender: 'user', text: qText },
      { id: `a-${Date.now() + 1}`, sender: 'assistant', text: reply, source },
    ]);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    answerQuery(query.trim());
    setQuery('');
  };

  const requestOpenAiExplanation = async () => {
    setAiLoading(true);
    setAiError(null);
    try {
      const res = await apiService.post<NonNullable<typeof aiResult>>('/v1/intelligence/gemini/explain', {
        medicine_id: 'MED-001',
        facility_id: 'FAC-102',
        current_stock: 180,
        horizon_days: 30,
      });
      setAiResult(res);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Unable to reach Gemini explanation endpoint.');
    } finally {
      setAiLoading(false);
    }
  };

  const topRec = redistributions[0];

  return (
    <div
      style={{
        background: 'linear-gradient(145deg, #17172B 0%, #22223A 100%)',
        color: '#FFFFFF',
        borderRadius: 'var(--radius-modal)',
        padding: '1.75rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '1.5rem',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <AiIndicator label="SYNMEDIX Decision Intelligence Active" />
          <h1 className="page-title" style={{ color: '#FFFFFF', marginTop: '0.5rem' }}>
            AI Decision Intelligence Centre
          </h1>
          <p style={{ margin: '0.25rem 0 0', color: 'rgba(255,255,255,0.68)' }}>
            Transparent, data-grounded operational recommendations and conversational intelligence.
          </p>
        </div>
        <Badge variant="mint">{redistributions.length + procurements.length} Active Insights</Badge>
      </div>

      {/* OpenAI Forecast Explanation Panel */}
      <Card surface="dark" style={{ border: '1px solid rgba(140, 124, 255, 0.35)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.75rem' }}>
          <div>
            <div className="metric-label" style={{ color: '#8C7CFF' }}>Google Gemini Integration</div>
            <h2 className="section-heading" style={{ color: '#FFFFFF', marginTop: '0.15rem' }}>
              Gemini-Powered Shortage Forecast Explanation
            </h2>
          </div>
          <Button size="sm" variant="ai" onClick={requestOpenAiExplanation} isLoading={aiLoading}>
            <Sparkles size={14} /> Generate Explanation
          </Button>
        </div>

        {aiError && (
          <div style={{ padding: '0.7rem', borderRadius: '8px', backgroundColor: 'rgba(255, 128, 107, 0.16)', color: '#FF806B', fontSize: '0.825rem' }}>
            {aiError}
          </div>
        )}

        {aiResult && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', fontSize: '0.825rem' }}>
            <div style={{ padding: '0.65rem', borderRadius: '8px', backgroundColor: '#22223A' }}>
              <strong style={{ color: '#72F1D3' }}>Actual Backend Data:</strong> {aiResult.actual_data.medicine_id} at {aiResult.actual_data.facility_id} • Predicted Daily: {aiResult.actual_data.predicted_daily} • Shortage Date: {aiResult.actual_data.potential_shortage_date ?? 'None'}
            </div>
            <div style={{ lineHeight: 1.55, color: 'rgba(255,255,255,0.9)' }}>{aiResult.ai_explanation}</div>
            <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.55)' }}>
              Model: {aiResult.model_used} • Requires human approval before action
            </div>
          </div>
        )}
      </Card>

      {/* 9-Point Structured AI Explanation */}
      {topRec && (
        <Card surface="dark" style={{ border: '1px solid rgba(114, 241, 211, 0.3)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', color: '#72F1D3', fontWeight: 700 }}>
              <Sparkles size={16} /> Priority AI Recommendation
            </span>
            <Badge variant="iris">Score {topRec.score}/100</Badge>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '0.85rem', fontSize: '0.825rem' }}>
            <div><strong style={{ color: '#72F1D3' }}>What was detected:</strong> Critical shortage risk</div>
            <div><strong style={{ color: '#72F1D3' }}>Facility affected:</strong> {topRec.destFacilityName}</div>
            <div><strong style={{ color: '#72F1D3' }}>Medicine affected:</strong> {topRec.medicineName}</div>
            <div><strong style={{ color: '#72F1D3' }}>Why happening:</strong> {topRec.explanation.whyRecommended}</div>
            <div><strong style={{ color: '#72F1D3' }}>Supporting data:</strong> Surplus {topRec.transferableSurplus} units; Batch {topRec.batchId}</div>
            <div><strong style={{ color: '#72F1D3' }}>Recommended action:</strong> Transfer {topRec.recommendedQty} units from {topRec.sourceFacilityName}</div>
            <div><strong style={{ color: '#72F1D3' }}>Constraints checked:</strong> {topRec.explanation.constraintsChecked.join(' • ')}</div>
            <div><strong style={{ color: '#72F1D3' }}>Estimated impact:</strong> {topRec.explanation.destinationGain}</div>
            <div><strong style={{ color: '#FF806B' }}>Human approval required:</strong> Authorised administrator sign-off before dispatch.</div>
          </div>
        </Card>
      )}

      {/* SYNMEDIX Intelligence Assistant */}
      <Card surface="dark" style={{ border: '1px solid #2D2D4A' }}>
        <h2 className="section-heading" style={{ color: '#FFFFFF', marginBottom: '0.75rem' }}>
          SYNMEDIX Intelligence Assistant
        </h2>

        <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
          {SAMPLE_QUESTIONS.map((q) => (
            <button
              key={q}
              onClick={() => answerQuery(q)}
              style={{
                padding: '0.35rem 0.7rem',
                borderRadius: '9999px',
                border: '1px solid rgba(140, 124, 255, 0.4)',
                backgroundColor: 'rgba(140, 124, 255, 0.14)',
                color: '#FFFFFF',
                fontSize: '0.75rem',
                cursor: 'pointer',
              }}
            >
              {q}
            </button>
          ))}
        </div>

        <div style={{ maxHeight: '260px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1rem' }}>
          {messages.map((m) => (
            <div
              key={m.id}
              style={{
                alignSelf: m.sender === 'user' ? 'flex-end' : 'flex-start',
                maxWidth: '85%',
                padding: '0.75rem 1rem',
                borderRadius: '12px',
                backgroundColor: m.sender === 'user' ? '#8C7CFF' : '#22223A',
                color: '#FFFFFF',
                fontSize: '0.85rem',
              }}
            >
              <div>{m.text}</div>
              {m.source && (
                <div style={{ fontSize: '0.7rem', color: '#72F1D3', marginTop: '0.3rem' }}>
                  Source: {m.source}
                </div>
              )}
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '0.6rem' }}>
          <div style={{ flex: 1 }}>
            <Input
              placeholder="Ask about shortages, surplus, expiry, or demand surges..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <Button type="submit" variant="ai">
            <Send size={15} /> Ask
          </Button>
        </form>
      </Card>
    </div>
  );
}
