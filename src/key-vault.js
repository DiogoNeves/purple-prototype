const slot = 'purple-api-v1';
const encoder = new TextEncoder();
let unlocked = '';
const changed = () => window.dispatchEvent(new Event('purple-key-change'));

export function keyState() {
  if (unlocked) return 'unlocked';
  try { return localStorage.getItem(slot) ? 'locked' : 'empty'; }
  catch { return 'unavailable'; }
}

async function derive(passphrase, salt) {
  const base = await crypto.subtle.importKey('raw', encoder.encode(passphrase), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 600000, hash: 'SHA-256' },
    base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

export async function saveKey(value, passphrase) {
  if (!/^sk-[A-Za-z0-9_-]{20,}$/.test(value)) throw new Error('Enter a complete OpenAI API key.');
  if (passphrase.length < 12) throw new Error('Use a passphrase of at least 12 characters.');
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await derive(passphrase, salt);
  const encrypted = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, encoder.encode(value));
  localStorage.setItem(slot, JSON.stringify({ salt: [...salt], iv: [...iv], data: [...new Uint8Array(encrypted)] }));
  unlocked = value;
  changed();
}

export async function unlockKey(passphrase) {
  const entry = localStorage.getItem(slot);
  try {
    const { salt, iv, data } = JSON.parse(entry);
    const key = await derive(passphrase, new Uint8Array(salt));
    const bytes = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: new Uint8Array(iv) }, key, new Uint8Array(data));
    if (localStorage.getItem(slot) !== entry) throw new Error();
    unlocked = new TextDecoder().decode(bytes);
  } catch { throw new Error('Could not unlock this key. Check your passphrase.'); }
  changed();
}

export function lockKey() { unlocked = ''; changed(); }
export function removeKey() { localStorage.removeItem(slot); lockKey(); }
window.addEventListener('storage', event => { if (!event.key || event.key === slot) lockKey(); });

export function sendToOpenAI(request, signal) {
  if (!unlocked) throw new Error('Unlock your key in Settings.');
  return fetch('https://api.openai.com/v1/responses', {
    method: 'POST', credentials: 'omit', redirect: 'error', referrerPolicy: 'no-referrer',
    headers: { Authorization: 'Bearer ' + unlocked, 'Content-Type': 'application/json' },
    body: JSON.stringify(request), signal,
  });
}
