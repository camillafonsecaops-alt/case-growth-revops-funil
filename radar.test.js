'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { conferirDados, priorizar, resumoSemanal, emCincoLinhas, numerosConferem } = require('./radar');
const funil = require('./funil-exemplo.json');
const HOJE = '2026-03-02';
const problemas = (id) => conferirDados(funil, HOJE).filter((a) => a.id === id).map((a) => a.problema);

test('acha repetição mesmo com nome escrito de outro jeito', () => assert.deepStrictEqual(problemas('N05'), ['pode repetir N01']));
test('valor fora do padrão e falta de valor vão para confirmação', () => {
  assert.deepStrictEqual(problemas('N04'), ['valor muito acima da média: confirmar']);
  assert.deepStrictEqual(problemas('N06'), ['sem valor']);
});
test('um valor muito alto não esconde a si mesmo na média', () => {
  const base = { empresa: 'X', etapa: 'reuniao' };
  const l = [{ ...base, id: 'A', empresa: 'A', valor: 10 }, { ...base, id: 'B', empresa: 'B', valor: 10 }, { ...base, id: 'C', empresa: 'C', valor: 100 }];
  assert.deepStrictEqual(conferirDados(l, HOJE).map((a) => a.id), ['C']);
});

test('data vencida e proposta sem decisor aparecem como risco', () => assert.deepStrictEqual(problemas('N02'), ['data prevista já passou', 'proposta sem decisor identificado']));

test('sinal do cliente pesa mais que tamanho', () => {
  const p = priorizar(funil, HOJE).map((x) => x.id);
  assert.ok(p.indexOf('N01') < p.indexOf('N02'));
  assert.ok(p.indexOf('N07') < p.indexOf('N02'));
});

test('negócio suspeito não entra no valor confiável nem na lista de ação', () => {
  const r = resumoSemanal(funil, HOJE);
  assert.strictEqual(r.total - r.confiavel, 620000 + 48000);
  assert.ok(!r.agir.some((a) => ['N04', 'N05', 'N06'].includes(a.id)));
});

test('resumo tem cinco linhas e o texto da IA não pode trazer número novo', () => {
  const linhas = emCincoLinhas(resumoSemanal(funil, HOJE));
  assert.strictEqual(linhas.length, 5);
  assert.strictEqual(numerosConferem(linhas.join(' '), linhas).ok, true);
  assert.deepStrictEqual(numerosConferem('O funil cresceu 37% e tem R$ 325.000 sem pendência.', linhas).estranhos, ['37']);
});
