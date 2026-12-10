import '@fontsource/crimson-pro/latin-600.css';
import './style.css';
import { createRoot } from 'react-dom/client';
import { Suspense, lazy, useEffect, useLayoutEffect, useRef, useState } from 'react';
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
const tools = [
  { label: 'Trade-offs', icon: Scale },
  { label: 'Experiment', icon: FlaskConical },
  { label: 'Ask AI', icon: Sparkles },
];

function moveOutlineFocus(event, buttons) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const index = buttons.indexOf(event.target);
  if (index < 0) return;
  const destinations = {
    ArrowUp: index - 1,
    ArrowDown: index + 1,
    Home: 0,
    End: buttons.length - 1,
  };
  if (!Object.hasOwn(destinations, event.key)) return;
  event.preventDefault();
  buttons[destinations[event.key]]?.focus();
}

function OptionList({ question, selected, onSelect, details = false, typing = '' }) {
  return <div className={details ? 'option-list detailed' : 'option-list'} role="group" aria-label={details ? 'Compare options' : 'Decision options'}
    onKeyDown={event => moveOutlineFocus(event, [...event.currentTarget.querySelectorAll('button')])}>
    {question.options.map((option, index) =>
      <button key={option.name} id={`${question.id}-option-${index}`} type="button" className="option" aria-pressed={index === selected} onClick={() => onSelect(index)}>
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
  return <dialog ref={dialog} aria-labelledby="notebook-title" onClose={onClose}>
    <header><h2 id="notebook-title">Notebook</h2><button className="icon-button" aria-label="Close notebook" onClick={() => dialog.current.close()}><X /></button></header>
    <pre>{markdown}</pre>
    <button className="secondary" onClick={download}><BookOpen /> Download Markdown</button>
  </dialog>;
}

function App() {
  const [typedLength, setTypedLength] = useState(0);
  const [focused, setFocused] = useState('mechanic');
  const [expanded, setExpanded] = useState(null);
  const [stage, setStage] = useState('Shape');
  const [aspect, setAspect] = useState('All aspects');
  const [choices, setChoices] = useState({});
  const [drafts, setDrafts] = useState({});
  const [tool, setTool] = useState(null);
  const [notebook, setNotebook] = useState(false);
  const [build, setBuild] = useState({ kind: 'Current preview', decisions: {} });
  const [run, setRun] = useState(0);
  const [status, setStatus] = useState('');
  const [aiReplies, setAiReplies] = useState({});
  const preview = useRef(null);
  const activeTool = useRef(null);
  const pendingFocus = useRef(null);
  const addOption = useRef(null);
  const demoAdded = typedLength === demoMechanic.name.length;
  const typing = !demoAdded && demoMechanic.name.slice(0, typedLength);
  const questions = demoAdded ? questionsWithDemo : initialQuestions;
  const visibleQuestions = questions.filter(item => aspect === 'All aspects' || aspect === item.aspect);
  const question = questions.find(({ id }) => id === focused);
  const ready = Object.keys(choices).length;

  useLayoutEffect(() => {
    if (!pendingFocus.current) return;
    document.getElementById(pendingFocus.current)?.focus();
    pendingFocus.current = null;
  });

  function finishDemoOption() {
    if (document.activeElement === addOption.current) {
      pendingFocus.current = `${mechanic.id}-option-${mechanic.options.length}`;
    }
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
    if (typing) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finishDemoOption();
    } else {
      setTypedLength(1);
    }
  }

  function inspect(next) {
    setFocused(next.id);
    setExpanded(next.id);
    setStage(next.stage);
    setTool(null);
    setStatus('');
  }

  function dismissTool() {
    activeTool.current?.focus();
    setTool(null);
    setStatus('');
  }

  function toggleTool(item, label, fromKeyboard) {
    if (item.id === focused && tool === label) {
      dismissTool();
      return;
    }
    if (fromKeyboard) pendingFocus.current = `${item.id}-details`;
    if (item.id !== focused) setExpanded(null);
    setFocused(item.id);
    setStage(item.stage);
    setTool(label);
    setStatus('');
  }

  function updateDraft(id, index) {
    setDrafts(previous => ({ ...previous, [id]: index }));
    setStatus('');
  }

  function setChoice(item, selected) {
    setChoices(previous => ({ ...previous, [item.id]: selected }));
    setStatus(`Chosen: ${item.options[selected].name}.`);
  }

  function runGame(kind, decisions) {
    setBuild({ kind, decisions });
    setRun(previous => previous + 1);
    setStatus('');
    if (window.matchMedia('(max-width: 760px)').matches) {
      requestAnimationFrame(() => preview.current?.focus());
    }
  }

  function nextQuestion() {
    const currentIndex = questions.indexOf(question);
    const ordered = [...questions.slice(currentIndex + 1), ...questions.slice(0, currentIndex)];
    const next = ordered.find(item => choices[item.id] === undefined);
    if (next) {
      pendingFocus.current = `${next.id}-question`;
      setAspect('All aspects');
      inspect(next);
    } else {
      setStatus('You’re at the last open question.');
    }
  }

  function handleQuestionKey(event, item, open) {
    if (event.altKey || event.shiftKey) return;
    const command = event.ctrlKey || event.metaKey;
    const toggle = event.ctrlKey && !event.metaKey && event.key === ' ';
    const expand = command ? event.key === 'ArrowDown' : event.key === 'ArrowRight';
    const collapse = command ? event.key === 'ArrowUp' : event.key === 'ArrowLeft';
    if (toggle || expand || collapse) {
      event.preventDefault();
      const hasCard = item.id === focused && tool;
      if (toggle ? open || hasCard : collapse) {
        if (open) setExpanded(null);
        else if (hasCard) dismissTool();
      } else if (!open) {
        inspect(item);
      } else if (!command) {
        document.getElementById(`${item.id}-option-${drafts[item.id] ?? choices[item.id] ?? 0}`)?.focus();
      }
      return;
    }
    const list = event.currentTarget.closest('.decision-list');
    moveOutlineFocus(event, [...list.querySelectorAll('.question')]);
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
      <section id="decisions" aria-label="Decision outline" className="outline" tabIndex={-1}>
        <div className="project">
          <img src={cover} alt="" width="136" height="132" />
          <div><h1>Little Worlds</h1><p>A small pixel-art platformer, built for the web.</p></div>
        </div>
        <div className="filters">
          <label className="pill aspect"><Layers /><select aria-label="Aspect" value={aspect} onChange={(event) => {
            const value = event.target.value;
            setAspect(value);
            if (value === 'Art' || value === 'Platform') {
              setStage('Direction');
              setExpanded(null);
              setTool(null);
              setStatus('');
            }
          }}>
            {['All aspects', 'Gameplay', 'Art', 'Platform'].map(item => <option key={item}>{item}</option>)}
          </select><ChevronDown /></label>
          <div className="pill stages" aria-label="Decision stage"><ListTree />
            {stages.map(item => <button key={item} aria-pressed={item === stage} onClick={() => {
              setStage(item);
              const match = questions.find(entry => entry.stage === item);
              if (match) {
                setAspect(aspect === 'Gameplay' ? aspect : 'All aspects');
                inspect(match);
              } else {
                setExpanded(null);
                setTool(null);
                setStatus('');
              }
            }}>{item}</button>)}
          </div>
        </div>
        <a className="preview-link" href="#preview">Game preview <ChevronDown /></a>
        <p id="outline-keys" className="visually-hidden">Use Up and Down to move between questions, Right to expand and Left to collapse. Tab reaches the tools.</p>
        <ul className="decision-list" role="list">
          {startingPoints.filter(item => aspect === 'All aspects' || aspect === item.aspect).map(({ question, answer }) =>
            <li className="fixed" key={question}><span className="rail-dot" /><span className="done"><Check /></span><span>{question}: <strong>{answer}</strong></span></li>,
          )}
          {visibleQuestions.map(item => {
            const active = item.id === focused ? tool : null;
            const open = item.id === expanded && !active;
            const chosen = item.options[choices[item.id]];
            const selected = drafts[item.id] ?? choices[item.id] ?? 0;
            const option = item.options[selected];
            const Arrow = open ? ChevronDown : ChevronRight;
            const cardId = `${item.id}-details`;
            const questionId = `${item.id}-question`;
            const optionsId = `${item.id}-options`;
            const runExperiment = () => runGame('Experiment', { ...choices, [item.id]: selected });
            return <li key={item.id} className="decision" onKeyDown={event => {
              if (event.key === 'Escape' && active) {
                event.preventDefault();
                dismissTool();
              } else if (open && (event.key === 'Escape' || event.key === 'ArrowLeft') &&
                  !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey &&
                  event.target.closest('.nested')) {
                event.preventDefault();
                document.getElementById(questionId)?.focus();
                if (event.key === 'Escape') setExpanded(null);
              }
            }}>
              <div className="decision-row">
                <button id={questionId} className="question" aria-expanded={open} aria-controls={open ? optionsId : undefined}
                  aria-describedby="outline-keys" aria-keyshortcuts="ArrowUp ArrowDown ArrowLeft ArrowRight Home End Control+Space"
                  onKeyDown={event => handleQuestionKey(event, item, open)}
                  onClick={() => open ? setExpanded(null) : inspect(item)}>
                  <Arrow className="caret" />
                  {chosen ? <span className="done"><Check /></span> : open || active ? <Circle className="open-dot" /> : <span className="pending" />}
                  <span><strong>{item.title}</strong>{chosen && <span className="answer"> · {chosen.name}</span>}</span>
                </button>
                <div className="decision-tools" role="group" aria-label={`${item.title} tools`}>
                  {tools.map(({ label, icon: Icon }) => <button key={label}
                    ref={active === label ? activeTool : null}
                    className="icon-button" aria-label={label} title={label}
                    aria-expanded={active === label} aria-controls={active === label ? cardId : undefined}
                    onClick={event => toggleTool(item, label, event.detail === 0)}><Icon /></button>)}
                </div>
              </div>
              {open && <div className="nested" id={optionsId}>
                <div className="question-meta"><span>{item.stage}</span>{item.critical && !chosen && <span>Critical</span>}</div>
                <OptionList question={item} selected={selected} onSelect={index => updateDraft(item.id, index)} typing={item.id === mechanic.id && typing} />
              </div>}
              {active && <section className="decision-card panel" id={cardId} aria-labelledby={`${cardId}-title`} tabIndex={-1}>
                <div className="panel-heading">
                  <h2 id={`${cardId}-title`}>{active}</h2>
                  <button className="icon-button" aria-label="Close details" onClick={dismissTool}><X /></button>
                </div>
                {active === 'Trade-offs' && <>
                  <p className="prompt">{item.prompt}</p>
                  <OptionList details question={item} selected={selected} onSelect={index => updateDraft(item.id, index)}
                    typing={item.id === mechanic.id && typing} />
                  {item.id === mechanic.id && !demoAdded && <button ref={addOption} className="next add-option" aria-disabled={Boolean(typing)} onClick={startDemoOption}><Plus /> Add an option</button>}
                  <dl className="trade-offs">
                    <div><dt><span className="gain"><Plus /></span>Gains</dt><dd>{option.gains}</dd></div>
                    <div><dt><span className="cost"><Minus /></span>Costs</dt><dd>{option.costs}</dd></div>
                    <div><dt><span><Undo2 /></span>Hard to undo</dt><dd>{option.undo}</dd></div>
                  </dl>
                  <div className="actions">
                    <button className="primary" onClick={() => setChoice(item, selected)}><Check /> Choose option</button>
                    <button className="secondary" onClick={runExperiment}><FlaskConical /> Run experiment</button>
                  </div>
                </>}
                {active === 'Experiment' && <>
                  <p className="prompt">Try {option.name} in Little Worlds.</p>
                  <button className="secondary" onClick={runExperiment}><FlaskConical /> Run experiment</button>
                </>}
                {active === 'Ask AI' && <>
                  <p className="prompt">Sample AI response for {item.title.toLowerCase()}.</p>
                  <button className="secondary" onClick={() => setAiReplies(previous => ({ ...previous, [item.id]: selected }))}><Sparkles /> What should I test first?</button>
                  {aiReplies[item.id] === selected && <p className="status" role="status">Try {option.name.toLowerCase()}. {option.gains} Watch for this trade-off: {option.costs}</p>}
                </>}
                {status && <p className="status" role="status">{status}</p>}
              </section>}
            </li>;
          })}
        </ul>
        <button className="next" onClick={nextQuestion}><Plus /> Next question</button>
        {!tool && status && <p className="status" role="status">{status}</p>}
        <span className="visually-hidden" role="status">{demoAdded ? `Added ${demoMechanic.name}.` : ''}</span>
      </section>

      <section id="preview" className="preview panel" aria-labelledby="preview-title" ref={preview} tabIndex={-1}>
        <a className="preview-link" href={tool ? `#${focused}-details` : '#decisions'}><ChevronRight /> Back to decisions</a>
        <h2 id="preview-title">{build.kind}</h2>
        <p className="prompt">{questions.map(item => item.options[build.decisions[item.id] ?? 0].name).join(' · ')}</p>
        <Suspense fallback={<p role="status">Loading game…</p>}><Game key={run} decisions={build.decisions} /></Suspense>
      </section>
    </main>
    {notebook && <Notebook questions={questions} choices={choices} onClose={() => setNotebook(false)} />}
  </>;
}

createRoot(document.getElementById('root')).render(<App />);
