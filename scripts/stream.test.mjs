import test from 'node:test';
import assert from 'node:assert/strict';
import { planEvents } from '../planner.js';
import { readPlan } from '../src/plan-stream.js';

function bytes(text) {
  return new ReadableStream({ start(controller) {
    for (const byte of new TextEncoder().encode(text)) controller.enqueue(Uint8Array.of(byte));
    controller.close();
  } });
}

test('split UTF-8 and JSON fields render before completion', async () => {
  const graph = { title: 'Café', nodes: [{ question: 'Where?', options: [{ name: '🏝' }] }] };
  const events = [...JSON.stringify(graph)].map(delta => ({ type: 'response.output_text.delta', delta }));
  events.push({ type: 'response.completed', response: { status: 'completed', model: 'test' } });
  const frames = [];
  for await (const frame of planEvents(bytes(events.map(e => 'data: ' + JSON.stringify(e) + '\r\n\r\n').join('')))) frames.push(frame);
  const previews = [];
  const result = await readPlan(bytes(frames.map(f => JSON.stringify(f)).join('\n')), p => previews.push(p));
  assert.deepEqual(result.graph, graph);
  assert.equal(previews.at(-1).nodes[0].options[0], '🏝');
  assert.ok(previews.some(p => p.nodes[0]?.question === 'Where?' && !p.nodes[0].options.length));
});

test('a dropped stream cannot replace saved decisions', async () => {
  await assert.rejects(readPlan(bytes('{"preview":{"nodes":[]}}\n'), () => {}), /Generation stopped/);
});
