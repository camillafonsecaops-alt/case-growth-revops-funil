'use strict';
const { mkdirSync, writeFileSync } = require('node:fs');
const { barras } = require('./grafico');
const { resumoSemanal, emCincoLinhas, priorizar } = require('./radar');
const HOJE = '2026-03-02';
const funil = require('./funil-exemplo.json');
const r = resumoSemanal(funil, HOJE);
console.log(emCincoLinhas(r).join('\n'));
console.table(r.achados);
console.table(priorizar(funil, HOJE).map(({ porque, falta, ...x }) => x));
const n = (v) => `R$ ${v / 1000} mil`;
const reg = funil.filter((x) => x.valor > 0).sort((a, b) => b.valor - a.valor);
const agir = new Set(r.agir.map((a) => a.id)), susp = new Set(r.achados.filter((a) => /repetir|confirmar/.test(a.problema)).map((a) => a.id));
mkdirSync('imagens', { recursive: true });
writeFileSync('imagens/funil.svg', barras({
  titulo: 'O maior valor do funil não é onde agir primeiro', apoio: 'Valor registrado por negócio. Dados fictícios.',
  legenda: [['azul', 'Agir nesta semana'], ['vermelho', 'Confirmar antes de usar'], ['cinza', 'Demais']],
  itens: reg.map((x) => ({ nome: `${x.empresa === 'EMPRESA ALFA LTDA' ? 'Alfa (repetida?)' : x.empresa.replace('Empresa ', '')}`, valor: x.valor, rotulo: n(x.valor), cor: agir.has(x.id) ? 'azul' : susp.has(x.id) ? 'vermelho' : 'cinza' })),
}));
