import { useEffect, useRef, useState } from 'react';
import { FlaskConical, Sparkles } from 'lucide-react';
import { compareOptions, verdict } from './analysis';

export function Evidence({ item, answers, additions, risk, ask, selected, onRecord }) {
  const localReview = import.meta.env.DEV && ['localhost', '127.0.0.1'].includes(location.hostname);
  const [results, setResults] = useState(null);
  const [reply, setReply] = useState('');
  const [busy, setBusy] = useState(false);
  const request = useRef(null);
  useEffect(() => () => request.current?.abort(), []);

  async function run() {
    const comparison = compareOptions(item, answers, additions);
    setResults(comparison);
    onRecord(comparison);
    if (!ask || !localReview) return;
    setReply('');
    setBusy(true);
    request.current = new AbortController();
    try {
      const response = await fetch('/api/review', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        signal: request.current.signal,
        body: JSON.stringify({ question: item.prompt, options: item.options, proposed: item.options[selected]?.name, risk, comparison }),
      });
      if (response.status === 401) return setReply('OpenAI rejected the key. On macOS, run npm run key:setup in Terminal and paste the full key. Otherwise, update OPENAI_API_KEY on the server.');
      if (response.status === 402) return setReply('OpenAI has no API credit available for this key. Local results are below.');
      if (response.status === 429) return setReply('Local review budget reached. You can still run experiments.');
      if (response.status === 413) return setReply('This comparison is too large for the review budget.');
      if (response.status === 503) return setReply('Key unavailable. On macOS run npm run key:setup in Terminal and allow Keychain access, or configure OPENAI_API_KEY on the server.');
      if (!response.ok) throw new Error();
      const result = await response.json();
      setReply(result.model + '\n\n' + result.text);
    } catch {
      setReply('OpenAI could not complete this review. The local results are below.');
    } finally {
      setBusy(false);
    }
  }

  const methods = [...new Set(results?.map(row => row.method).filter(Boolean))];
  return <>
    <p className="prompt">{item.prompt}</p>
    {ask && !localReview && <p>AI review requires the local Purple server. You can run the comparison here.</p>}
    {ask && localReview && <p>Send the options, reversal risk and local test results to OpenAI for a challenge to the proposed approach.</p>}
    <button className="secondary" disabled={busy} onClick={run}>
      {ask && localReview ? <Sparkles /> : <FlaskConical />}{busy ? 'Reviewing…' : ask && localReview ? 'Challenge these options' : 'Run experiment'}
    </button>
    {reply && <p role="status" className="review-reply">{reply}</p>}
    {results && <div className="evidence" aria-live="polite">
      <p><strong>{verdict(results)}</strong></p>
      {methods.length === 1 && <p>{methods[0]}</p>}
      {results.map(row => <div key={row.name}>
        <strong>{row.name}</strong>
        {methods.length > 1 && <p>{row.method}</p>}
        {row.trials && <p>{row.failed} of {row.trials} checks failed.</p>}
        {row.counterexample && <p>Counterexample — {row.counterexample}.</p>}
        {row.open.length > 0 && <p>Still open — {row.open.join(', ')}</p>}
      </div>)}
    </div>}
  </>;
}
