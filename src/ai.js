import { planEvents, prepare } from '../planner';
import { keyState, sendToOpenAI } from './key-vault';

export const localServer = import.meta.env.DEV && ['localhost', '127.0.0.1'].includes(location.hostname);

export async function aiFetch(options) {
  const state = keyState();
  if (import.meta.env.DEV && localServer && state === 'empty') {
    return fetch('/api/review', options);
  }
  if (state !== 'unlocked') {
    window.dispatchEvent(new Event('purple-settings'));
    throw new Error('Add or unlock your key in Settings and try again.');
  }
  const { request, status, planning, game, studio } = prepare(JSON.parse(options.body));
  if (status) return new Response(null, { status });
  const response = await sendToOpenAI(request, options.signal);
  if (!response.ok) {
    if (response.status === 401 || response.status === 403) throw new Error('OpenAI denied access. Check your key and model permissions in Settings.');
    if (response.status === 429) throw new Error('OpenAI reached a rate or credit limit for your key.');
    throw new Error('OpenAI could not complete this request.');
  }
  if (!planning) {
    const data = await response.json();
    const text = data.output.flatMap(item => item.content ?? []).find(item => item.type === 'output_text')?.text;
    if (!text) throw new Error('OpenAI returned no review.');
    return Response.json({ text, model: data.model });
  }
  const events = planEvents(response.body, game, studio);
  return new Response(new ReadableStream({
    async pull(controller) {
      const { done, value } = await events.next();
      if (done) controller.close();
      else controller.enqueue(new TextEncoder().encode(JSON.stringify(value) + '\n'));
    },
    cancel() { return events.return(); },
  }));
}
