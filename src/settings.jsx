import { Settings2, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { keyState, lockKey, removeKey, saveKey, unlockKey } from './key-vault';
import { localServer } from './ai';

export function Settings() {
  const dialog = useRef(null);
  const [state, setState] = useState(keyState);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [replace, setReplace] = useState(false);
  const adding = state === 'empty' || replace;
  useEffect(() => {
    const show = () => dialog.current.showModal();
    const changed = () => { setState(keyState()); setReplace(false); setNotice(''); };
    window.addEventListener('purple-settings', show);
    window.addEventListener('purple-key-change', changed);
    return () => {
      window.removeEventListener('purple-settings', show);
      window.removeEventListener('purple-key-change', changed);
    };
  }, []);
  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true);
    try {
      const password = form.elements.passphrase.value;
      if (adding) await saveKey(form.elements.secret.value.trim(), password);
      else await unlockKey(password);
      form.reset();
      setNotice(adding ? 'Saved and unlocked for this tab.' : 'Unlocked for this tab.');
    } catch (err) { setNotice(err.name === 'Error' ? err.message : 'Could not save the key. Check browser storage and HTTPS.'); }
    finally { setBusy(false); }
  }
  return <>
    <button className="quiet settings-toggle" title="Settings" aria-label="Settings" onClick={() => dialog.current.showModal()}><Settings2 /></button>
    <dialog className="settings-pane" aria-labelledby="settings-title" ref={dialog}
      onClose={() => { setNotice(''); setReplace(false); dialog.current.querySelector('form')?.reset(); }}>
      <header><h2 id="settings-title">Settings</h2><button aria-label="Close settings" className="quiet" onClick={() => dialog.current.close()}><X /></button></header>
      <h3>OpenAI API key</h3>
      <p>{state === 'unlocked' ? 'Using your browser key in this tab.' : state === 'locked' ? 'Your saved key is locked.' :
        localServer ? 'Using the local server. Adding a browser key overrides it.' : 'AI features require your own key.'}</p>
      <p>Browser keys go directly to OpenAI. Usage is billed to your account. Use a dedicated key with spending limits on a trusted device.</p>
      {!window.isSecureContext || state === 'unavailable' ? <p>Browser storage requires HTTPS or localhost and access to site data.</p> :
        (adding || state === 'locked') && <form key={String(adding)} onSubmit={submit} autoComplete="off">
          {adding && <label>API key<input type="password" name="secret" autoComplete="off" placeholder="sk-…" required /></label>}
          <label>Passphrase<input type="password" name="passphrase" autoComplete="off" minLength={12} placeholder="At least 12 characters" required /></label>
          <small>Encrypted in this browser. Unlock after reloading. Your passphrase is never saved by Purple. Scripts on this site could access an unlocked key.</small>
          <button className="primary" disabled={busy}>{busy ? 'Working…' : adding ? 'Save key' : 'Unlock key'}</button>
        </form>}
      {['locked', 'unlocked'].includes(state) && <div className="key-actions">
        {state === 'unlocked' && !replace && <button className="quiet" disabled={busy} onClick={lockKey}>Lock</button>}
        <button className="quiet" disabled={busy} onClick={() => { setReplace(!replace); setNotice(''); }}>{replace ? 'Cancel' : 'Replace key'}</button>
        <button className="quiet" disabled={busy} onClick={() => {
          if (confirm('Remove the saved key from this browser? The key stays active at OpenAI.')) removeKey();
        }}>Remove key</button>
      </div>}
      <div role="status">{notice}</div>
    </dialog>
  </>;
}
