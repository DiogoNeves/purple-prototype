import '@fontsource/crimson-pro/latin-600.css';
import './style.css';
import { createRoot } from 'react-dom/client';
import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import {
  BookOpen, Check, ChevronDown, ChevronRight, Circle, FlaskConical, Hammer, Layers,
  ListTree, Minus, Plus, Scale, Sparkles, Undo2, Workflow, X,
} from 'lucide-react';
import { demoMechanic, notebookText, questions as initialQuestions, startingPoints } from './decisions';
import cover from './little-worlds.jpg';

const mechanic = initialQuestions.find(({ id }) => id === 'mechanic');
const questionsWithDemo = initialQuestions.map(question => question === mechanic
  ? { ...question, options: [...question.options, demoMechanic] }
  : question);

const Game = lazy(() => import('./game'));
const stages = ['Direction', 'Shape', 'Build', 'Detail'];
const tabs = [
  { label: 'Trade-offs', icon: Scale },
  { label: 'Experiment', icon: FlaskConical },
  { label: 'Ask AI', icon: Sparkles },
];

function OptionList({ question, selected, onSelect, details = false, typing = '' }) {
  return <div className={details ? 'option-list detailed' : 'option-list'} role="group" aria-label={details ? 'Compare options' : 'Decision options'}>
    {question.options.map((option, index) =>
      <button key={option.name} type="button" className="option" aria-pressed={index === selected} onClick={() => onSelect(index)}>
        <span className="radio" aria-hidden="true" />
        <span className="option-text"><strong>{option.name}</strong>{details && <small>{option.summary}</small>}</span>
        {details && index === 0 && <span className="suggested">Suggested</span>}
      </button>,
    )}
    {typing && <div className="option typing-option" aria-hidden="true">
      <span className="radio" />
      <span className="option-text"><strong>{typing}</strong><span className="typing-caret" /></span>
    </div>}
  </div>;
}

function Notebook({ questions, choices, onClose }) {
  const dialog = useRef(null);
  const markdown = notebookText(questions, choices);
  useEffect(() => { dialog.current.showModal(); }, []);
  function download() {
    const url = URL.createObjectURL(new Blob([markdown], { type: 'text/markdown' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'little-worlds.md';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return <dialog ref={dialog} onClose={onClose}>
    <header><h2>Notebook</h2><button className="icon-button" aria-label="Close notebook" onClick={() => dialog.current.close()}><X /></button></header>
    <pre>{markdown}</pre>
    <button className="secondary" onClick={download}><BookOpen /> Download Markdown</button>
  </dialog>;
}

function App() {
  const [typedLength, setTypedLength] = useState(0);
  const [focused, setFocused] = useState('mechanic');
  const [expanded, setExpanded] = useState('mechanic');
  const [stage, setStage] = useState('Shape');
  const [aspect, setAspect] = useState('All aspects');
  const [choices, setChoices] = useState({});
  const [drafts, setDrafts] = useState({});
  const [tab, setTab] = useState('Trade-offs');
  const [notebook, setNotebook] = useState(false);
  const [build, setBuild] = useState(null);
  const [run, setRun] = useState(0);
  const [status, setStatus] = useState('');
  const [aiReply, setAiReply] = useState(false);
  const panel = useRef(null);
  const demoAdded = typedLength === demoMechanic.name.length;
  const typing = !demoAdded && demoMechanic.name.slice(0, typedLength);
  const questions = demoAdded ? questionsWithDemo : initialQuestions;
  const question = questions.find(({ id }) => id === focused);
  const selected = drafts[focused] ?? choices[focused] ?? 0;
  const option = question.options[selected];
  const ready = Object.keys(choices).length;
  function finishDemoOption() {
    setTypedLength(demoMechanic.name.length);
    setDrafts(previous => ({ ...previous, [mechanic.id]: mechanic.options.length }));
  }

  useEffect(() => {
    if (!typing) return;
    const timer = setTimeout(() => {
      if (typedLength === demoMechanic.name.length - 1) {
        finishDemoOption();
      } else {
        setTypedLength(typedLength + 1);
      }
    }, 105);
    return () => clearTimeout(timer);
  }, [typing, typedLength]);

  function startDemoOption() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finishDemoOption();
    } else {
      setTypedLength(1);
    }
  }

  function inspect(next, scroll = true) {
    setFocused(next.id);
    setExpanded(next.id);
    setStage(next.stage);
    setTab('Trade-offs');
    setStatus('');
    setAiReply(false);
    if (scroll && window.matchMedia('(max-width: 760px)').matches) {
      requestAnimationFrame(() => panel.current.scrollIntoView({ block: 'start' }));
    }
  }

  function updateDraft(id, index) {
    setDrafts(previous => ({ ...previous, [id]: index }));
    setStatus('');
    setAiReply(false);
  }

  function setChoice() {
    setChoices(previous => ({ ...previous, [focused]: selected }));
    setStatus(`Chosen: ${option.name}.`);
  }

  function runGame(kind, decisions) {
    setBuild({ kind, decisions });
    setRun(previous => previous + 1);
    setTab('Experiment');
    setStatus('');
    if (window.matchMedia('(max-width: 760px)').matches) {
      requestAnimationFrame(() => panel.current.scrollIntoView({ block: 'start' }));
    }
  }

  function nextQuestion() {
    const currentIndex = questions.indexOf(question);
    const ordered = [...questions.slice(currentIndex + 1), ...questions.slice(0, currentIndex)];
    const next = ordered.find(item => choices[item.id] === undefined);
    if (next) {
      setAspect('All aspects');
      inspect(next);
    } else {
      setStatus('You’re at the last open question.');
    }
  }

  return <>
    <header className="topbar">
      <div className="breadcrumbs"><span className="brand"><Workflow /> Decisions</span><span className="slash">/</span><span>Little Worlds</span></div>
      <div className="toolbar">
        <button className="quiet" aria-label="Notebook" onClick={() => setNotebook(true)}><BookOpen /><span>Notebook</span></button>
        <button className="primary compile" onClick={() => runGame('Compiled preview', choices)}><Hammer /> Compile <span>· {2 + ready}</span></button>
      </div>
    </header>
    <main className="workspace">
      <section aria-label="Decision outline" className="outline">
        <div className="project">
          <img src={cover} alt="" width="136" height="132" />
          <div><h1>Little Worlds</h1><p>A small pixel-art platformer, built for the web.</p></div>
        </div>
        <div className="filters">
          <label className="pill aspect"><Layers /><select aria-label="Aspect" value={aspect} onChange={(event) => {
            const value = event.target.value;
            setAspect(value);
            if (value === 'Gameplay') inspect(question, false);
            if (value === 'Art' || value === 'Platform') setStage('Direction');
          }}>
            {['All aspects', 'Gameplay', 'Art', 'Platform'].map(item => <option key={item}>{item}</option>)}
          </select><ChevronDown /></label>
          <div className="pill stages" aria-label="Decision stage"><ListTree />
            {stages.map(item => <button key={item} aria-pressed={item === stage} onClick={() => {
              setStage(item);
              const match = questions.find(entry => entry.stage === item);
              if (match) {
                setAspect(aspect === 'Gameplay' ? aspect : 'All aspects');
                inspect(match, false);
              } else {
                setExpanded(null);
              }
            }}>{item}</button>)}
          </div>
        </div>
        <ul className="decision-list">
          {startingPoints.filter(item => aspect === 'All aspects' || aspect === item.aspect).map(({ question, answer }) =>
            <li className="fixed" key={question}><span className="rail-dot" /><span className="done"><Check /></span><span>{question}: <strong>{answer}</strong></span></li>,
          )}
          {questions.filter(item => aspect === 'All aspects' || aspect === item.aspect).map(item => {
            const open = item.id === expanded;
            const chosen = item.options[choices[item.id]];
            const Arrow = open ? ChevronDown : ChevronRight;
            return <li key={item.id} className={open ? 'decision open' : 'decision'}>
              <button className="question" aria-expanded={open} onClick={() => open ? setExpanded(null) : inspect(item)}>
                <Arrow className="caret" />
                {chosen ? <span className="done"><Check /></span> : open ? <Circle className="open-dot" /> : <span className="pending" />}
                <span><strong>{item.title}{open && !chosen && '?'}</strong>{chosen && <span className="answer"> · {chosen.name}</span>}{!open && !chosen && item.id !== 'mechanic' && <span className="answer"> ({item.options.length})</span>}</span>
                {open && <span className="tag">{item.stage}</span>}
                {open && item.critical && !chosen && <span className="tag critical">Critical</span>}
              </button>
              {open && <div className="nested"><OptionList question={item} selected={drafts[item.id] ?? choices[item.id] ?? 0} onSelect={index => updateDraft(item.id, index)} typing={item.id === mechanic.id && typing} /></div>}
            </li>;
          })}
        </ul>
        <button className="next" onClick={nextQuestion}><Plus /> Next question</button>
      </section>

      <section className="inspector" aria-label="Decision details" ref={panel}>
        <div className="tabs" aria-label="Decision tools">
          {tabs.map(({ label, icon: Icon }) => <button key={label} aria-pressed={tab === label} onClick={() => setTab(label)}><Icon />{label}</button>)}
        </div>
        <div className="panel">
          {tab === 'Trade-offs' && <>
            <h2>{question.title}</h2><p className="prompt">{question.prompt}</p>
            <OptionList details question={question} selected={selected} onSelect={index => updateDraft(focused, index)}
              typing={focused === mechanic.id && typing} />
            {focused === mechanic.id && !demoAdded && <button className="next add-option" disabled={Boolean(typing)} onClick={startDemoOption}><Plus /> Add an option</button>}
            <span className="visually-hidden" role="status">{demoAdded ? `Added ${demoMechanic.name}.` : ''}</span>
            <dl className="trade-offs">
              <div><dt><span className="gain"><Plus /></span>Gains</dt><dd>{option.gains}</dd></div>
              <div><dt><span className="cost"><Minus /></span>Costs</dt><dd>{option.costs}</dd></div>
              <div><dt><span><Undo2 /></span>Hard to undo</dt><dd>{option.undo}</dd></div>
            </dl>
            <div className="actions">
              <button className="primary" onClick={setChoice}><Check /> Choose option</button>
              <button className="secondary" onClick={() => runGame('Experiment', { ...choices, [focused]: selected })}><FlaskConical /> Run experiment</button>
            </div>
          </>}
          {tab === 'Experiment' && <>
            <h2>{build?.kind ?? 'Experiment'}</h2>
            <p className="prompt">{build ? questions.map(item => item.options[build.decisions[item.id] ?? 0].name).join(' · ') : 'Try the selected option in Little Worlds.'}</p>
            {build ? <Suspense fallback={<p role="status">Loading game…</p>}><Game key={run} decisions={build.decisions} /></Suspense>
              : <button className="secondary" onClick={() => runGame('Experiment', { ...choices, [focused]: selected })}><FlaskConical /> Run experiment</button>}
          </>}
          {tab === 'Ask AI' && <>
            <h2>Ask AI</h2><p className="prompt">Sample AI response for {question.title.toLowerCase()}.</p>
            <button className="secondary" onClick={() => setAiReply(true)}><Sparkles /> What should I test first?</button>
            {aiReply && <p role="status">Try {option.name.toLowerCase()}. {option.gains} Watch for this trade-off: {option.costs}</p>}
          </>}
          {status && <p className="status" role="status">{status}</p>}
        </div>
      </section>
    </main>
    {notebook && <Notebook questions={questions} choices={choices} onClose={() => setNotebook(false)} />}
  </>;
}

createRoot(document.getElementById('root')).render(<App />);
