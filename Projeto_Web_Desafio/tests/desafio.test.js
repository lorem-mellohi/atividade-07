import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DemoDevice, decodeLine, freshState, isFresh, updateState } from '../src/protocol.js';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');

test('desafio: botões lento e rapido existem, começam desabilitados e estão associados a T:2000 e T:200', () => {
  assert.match(html, /<button id="lento" disabled>/);
  assert.match(html, /<button id="rapido" disabled>/);
  assert.match(main, /ui\.lento\.addEventListener\('click', \(\) => send\('T:2000'\)\)/);
  assert.match(main, /ui\.rapido\.addEventListener\('click', \(\) => send\('T:200'\)\)/);
});

test('desafio: lento e rapido entram na mesma regra de habilitação dos demais controles (dados válidos)', () => {
  assert.match(main, /for \(const id of \[[^\]]*'lento', 'rapido'\]\) ui\[id\]\.disabled = busy \|\| !active \|\| !fresh;/);
});

test('desafio: T:2000 e T:200 são aceitos e confirmados; a frequência vem do período CONFIRMADO', () => {
  const lines = [], demo = new DemoDevice(l => lines.push(l)), state = freshState();
  const confirmar = (cmd, t) => {
    lines.length = 0; demo.command(cmd, t);
    for (const l of lines) { const ev = decodeLine(l); if (ev) updateState(state, ev, t); }
  };
  confirmar('T:2000', 1000);
  assert.equal(state.period, 2000); assert.equal(1000 / state.period, 0.5);
  confirmar('T:200', 2000);
  assert.equal(state.period, 200); assert.equal(1000 / state.period, 5);
  assert.ok(isFresh(state, 2100));
});

test('desafio: pedido sem confirmação não altera o período exibido (solicitado ≠ confirmado)', () => {
  const lines = [], demo = new DemoDevice(l => lines.push(l)), state = freshState();
  updateState(state, decodeLine('INTERVALO:1000'), 0);
  demo.command('T:99999', 10);                       // inválido: a placa responde erro e NÃO confirma período
  for (const l of lines) { const ev = decodeLine(l); if (ev) updateState(state, ev, 10); }
  assert.equal(lines.at(-1), 'ERRO:INTERVALO');
  assert.equal(state.period, 1000);                  // a tela continua com o último período confirmado
});
