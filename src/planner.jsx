import { aiFetch } from './ai';
import { Settings } from './settings';
import { readPlan } from './plan-stream';
import { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronRight, Download, Plus, Sparkles, Workflow } from 'lucide-react';

const storage = 'purple-plan-v1';
const errors = {
  400: 'This branch is too long. Try a shorter path.',
  401: 'OpenAI rejected the key. Run npm run key:setup in Terminal.',
  402: 'OpenAI has no API credit available.',
  429: 'The local AI budget has been reached.',
  503: 'Allow Keychain access or run npm run key:setup in Terminal.',
};

function loadPlan() {
  try { return JSON.parse(localStorage.getItem(storage)); }
  catch { return null; }
}

// IDs include the parent option so alternate branches keep independent answers.
function visibleNodes(plan, nodes = plan.nodes, prefix = '', path = []) {
  return nodes.map((node, i) => {
    const id = prefix + i;
    const picked = plan.answers[id];
    const index = picked ?? (node.risk === 'reversible' ? 0 : undefined);
    const answer = node.options[index];
    const branch = id + '.' + index;
    const steps = answer ? [...path, node.question + ' — ' + answer.name] : path;
    const next = answer?.next ? [answer.next] : plan.extensions[branch] ?? [];
    const children = answer ? visibleNodes(plan, next, branch + '.', steps) : [];
    return { ...node, id, branch, steps, index, answer, children,
      label: picked !== undefined ? 'You' : answer ? 'AI default' : 'Your call' };
  });
}

function markdown(nodes, depth = 0) {
  return nodes.flatMap(node => [
    '  '.repeat(depth) + '- ' + node.question + ' — ' + (node.answer?.name ?? 'Open') + ' (' + node.label + ')',
    '  '.repeat(depth + 1) + 'AI recommends ' + node.options[0].name + '. ' + node.rationale,
    ...markdown(node.children, depth + 1),
  ]);
}

function Incoming({ preview, total }) {
  const nodes = preview?.nodes ?? [];
  return <div className="incoming">
    <p role="status"><Sparkles /> {nodes.length
      ? `Mapping decision ${nodes.length} of ${total}…`
      : total === 3 ? 'Mapping decisions…' : 'Finding follow-ups…'}</p>
    <ul aria-live="polite" aria-relevant="additions">{nodes.map((node, index) =>
      <li key={index}>
        <strong>{node.question}</strong>
        <ul>{node.options.map((option, i) => <li key={i}>{option}</li>)}</ul>
      </li>)}</ul>
  </div>;
}

export function Planner() {
  const [plan, setPlan] = useState(loadPlan);
  const [start, setStart] = useState(!plan);
  const [brief, setBrief] = useState('');
  const [preview, setPreview] = useState(null);
  const request = useRef(null);
  useEffect(() => () => request.current?.abort(), []);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [open, setOpen] = useState({ 0: true });
  const [unsaved, setUnsaved] = useState(false);
  useEffect(() => {
    if (!plan) return;
    try { localStorage.setItem(storage, JSON.stringify(plan)); setUnsaved(false); }
    catch { setUnsaved(true); }
  }, [plan]);

  async function generate(node) {
    if (busy) return;
    request.current = new AbortController();
    setBusy(node?.branch ?? 'project');
    setError('');
    try {
      const response = await aiFetch({
        signal: request.current.signal, method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind: 'plan', brief: node ? plan.brief : brief.trim(), path: node?.steps ?? [] }),
      });
      if (!response.ok) throw new Error(errors[response.status] ?? 'Could not generate decisions. Try again.');
      const { graph, model } = await readPlan(response.body, setPreview);
      if (node) {
        setPlan(current => ({ ...current, extensions: { ...current.extensions, [node.branch]: graph.nodes } }));
      } else {
        setPlan({ ...graph, brief: brief.trim(), model, answers: {}, extensions: {} });
        setOpen({ 0: true });
        setBrief('');
        setStart(false);
      }
    } catch (err) { setError(err.message); }
    finally { setBusy(''); setPreview(null); }
  }

  function tree(nodes) {
    return <ul>{nodes.map(node => {
      const expanded = !!open[node.id];
      const Icon = expanded ? ChevronDown : ChevronRight;
      function toggle() {
        const next = { ...open, [node.id]: !expanded };
        if (expanded) for (const id of Object.keys(next)) if (id.startsWith(node.id + '.')) delete next[id];
        setOpen(next);
      }
      return <li key={node.id}>
        <button className="plan-row" aria-expanded={expanded} onClick={toggle}
          onKeyDown={event => {
            const rows = [...document.querySelectorAll('.plan-row')];
            const i = rows.indexOf(event.currentTarget);
            if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
              event.preventDefault();
              rows[i + (event.key === 'ArrowUp' ? -1 : 1)]?.focus();
            } else if (event.key === (expanded ? 'ArrowLeft' : 'ArrowRight')) toggle();
            else if (expanded && event.key === 'ArrowRight') {
              event.currentTarget.nextElementSibling.querySelector('.option')?.focus();
            }
          }}>
          <Icon /><span><strong>{node.question}</strong>{node.answer && ' · ' + node.answer.name}</span>
          <small className={node.answer ? '' : 'needs-you'}>{node.label}</small>
        </button>
        {expanded && <div className="plan-branch">
          <div className="option-list detailed" onKeyDown={event => {
            const buttons = [...event.currentTarget.querySelectorAll('button')];
            if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
              event.preventDefault();
              buttons[buttons.indexOf(event.target) + (event.key === 'ArrowUp' ? -1 : 1)]?.focus();
            } else if (event.key === 'Escape' || event.key === 'ArrowLeft') {
              event.currentTarget.parentElement.previousElementSibling.focus();
            }
          }}>
            {node.options.map((option, i) => <button key={i} className="option" disabled={!!busy}
              aria-pressed={node.index === i} onClick={() => setPlan({ ...plan, answers: { ...plan.answers, [node.id]: i } })}>
              <span className="radio" /><span className="option-text"><strong>{option.name}</strong>
                <small>{option.tradeoff}</small></span>
            </button>)}
          </div>
          <p><Sparkles /> <strong>{node.options[0].name}</strong> · {node.rationale}</p>
          {busy === node.branch ? <Incoming preview={preview} total={2} /> : node.children.length ? tree(node.children) : node.answer &&
            <button className="next" disabled={!!busy} onClick={() => generate(node)}>
              <Plus /> Generate follow-ups
            </button>}
        </div>}
      </li>;
    })}</ul>;
  }

  const nodes = plan && visibleNodes(plan);
  const notes = plan && ['# ' + plan.title, plan.brief, ...markdown(nodes)].join('\n');
  return <>
    <header className="topbar">
      <span className="brand"><Workflow /> Purple</span>
      <div className="toolbar"><Settings />
        {!start && <button className="quiet" disabled={!!busy} onClick={() => { setError(''); setStart(true); }}><Plus /> New project</button>}
        <a className="quiet" href="#little-worlds">Little Worlds</a>
      </div>
    </header>
    <main className={'planner' + (start && !busy ? ' plan-start' : '')}>
      {busy === 'project' ? <>
        <h1>{preview?.title ?? 'Your project'}</h1>
        <p>{brief}</p>
        <Incoming preview={preview} total={3} />
      </> : start ? <form onSubmit={event => {
        event.preventDefault();
        if (plan && !window.confirm('Replace your saved decision graph? Download it first if you want a copy.')) return;
        generate();
      }}>
        <h1><label htmlFor="brief">What are you building?</label></h1>
        <p>AI will pick reversible defaults and leave the big decisions to you.</p>
        <textarea id="brief" autoFocus required maxLength={2000} disabled={!!busy} value={brief}
          onChange={event => setBrief(event.target.value)}
          onKeyDown={event => { if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') event.currentTarget.form.requestSubmit(); }}
          placeholder="A shared reading list for my book club, where we can vote on what to read next…" />
        <div className="plan-actions">
          <small>Your brief and any requested follow-up paths go to OpenAI.</small>
          <button className="primary" disabled={!brief.trim() || !!busy}><Sparkles />Generate decisions</button>
        </div>
        {plan && <button type="button" className="quiet" disabled={!!busy} onClick={() => { setStart(false); setError(''); }}>Return to {plan.title}</button>}
      </form> : <>
        <h1>{plan.title}</h1>
        <p>{plan.brief}</p>
        <div className="plan-actions">
          <small>{plan.model} · {unsaved ? 'Could not save locally' : 'Saved in this browser'}</small>
          <a className="quiet" download="decisions.md" href={'data:text/markdown;charset=utf-8,' + encodeURIComponent(notes)}><Download /> Notebook</a>
        </div>
        {tree(nodes)}
      </>}
      {error && <p role="alert">{error}</p>}
    </main>
  </>;
}
