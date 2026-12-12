import test from 'node:test';
import assert from 'node:assert/strict';
import { activeDecisions, revise } from '../src/studio-model.js';
import { playerDocument } from '../src/studio-player.js';
import { studioRequest } from '../planner.js';

const decision = question => ({ question, risk: 'critical', options: [{ name: 'A' }, { name: 'B' }] });
const patch = question => ({ title: 'Test', nodes: [decision(question)], edits: [], modules: [] });
const root = revise({ modules: [], nodes: [], history: [] },
  { ...patch('First'), modules: [{ id: 'logic', code: 'let n=0' }, { id: 'render', code: 'function frame(){}' }] }, {});

test('branch choices reveal independent descendants and restore previous work', () => {
  const a = revise(root, patch('A detail'), { id: 'd0', answer: 'A' });
  const deep = revise(a, patch('Deep'), { id: 'd1', answer: 'custom' });
  const b = revise(deep, patch('B detail'), { id: 'd0', answer: 'B' });
  assert.deepEqual(activeDecisions(b).map(i => i.question), ['First', 'B detail']);
  const restored = revise(b, patch('A detail'), { id: 'd0', answer: 'A' });
  assert.deepEqual(activeDecisions(restored).map(i => i.question), ['First', 'A detail', 'Deep']);
  assert.equal(root.nodes[0].answer, null);
});

test('module edits replace just one part without mutating earlier versions', () => {
  const next = revise(root, { ...patch('Later'), modules: [{ id: 'logic', code: 'let n=1' }] }, {});
  assert.equal(next.modules[0].code, 'let n=1');
  assert.equal(root.modules[0].code, 'let n=0');
  assert.deepEqual(next.modules[1], root.modules[1]);
});

test('generated strings cannot close the player script', () => {
  const output = playerDocument([{ code: '</script><script>bad()</script>' }]);
  assert.equal(output.match(/<script>/g).length, 1);
  assert.match(output, /connect-src 'none'/);
});

test('studio limits input by byte size and requests streaming', () => {
  assert.equal(studioRequest({brief:'test', action:{}}).stream, true);
  assert.equal(studioRequest({brief:'ð'.repeat(35000), action:{}}), undefined);
});
