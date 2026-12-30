'use strict';
// Radar semanal: confere os dados, aponta risco por regra e escolhe onde agir. A IA, quando entra, só redige.
const DIA = 864e5;
const dias = (d, hoje) => Math.floor((new Date(hoje) - new Date(d)) / DIA);

// Antes de priorizar: o que não pode ser usado sem confirmação.
function conferirDados(negocios, hoje) {
  const achados = [];
  const vistos = new Map();
  const comValor = negocios.filter((n) => n.valor > 0);
  // Média dos outros: incluir o próprio negócio na conta esconderia justamente o valor fora do padrão.
  const mediaDosOutros = (n) => comValor.filter((x) => x !== n).reduce((s, x) => s + x.valor, 0) / Math.max(1, comValor.length - 1);
  for (const n of negocios) {
    const chave = n.empresa.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\b(ltda|sa|me)\b|[^a-z0-9]/g, '');
    if (vistos.has(chave)) achados.push({ id: n.id, problema: `pode repetir ${vistos.get(chave)}` });
    else vistos.set(chave, n.id);
    if (!(n.valor > 0)) achados.push({ id: n.id, problema: 'sem valor' });
    else if (comValor.length > 1 && n.valor > mediaDosOutros(n) * 4) achados.push({ id: n.id, problema: 'valor muito acima da média: confirmar' });
    if (n.previsao && new Date(n.previsao) < new Date(hoje)) achados.push({ id: n.id, problema: 'data prevista já passou' });
    if (n.etapa === 'proposta' && !n.decisor) achados.push({ id: n.id, problema: 'proposta sem decisor identificado' });
  }
  return achados;
}

const SINAIS = [
  { nome: 'pediu proposta, contrato ou próxima reunião', pontos: 35, se: (n) => n.pediuAvanco },
  { nome: 'decisor na conversa', pontos: 25, se: (n) => n.decisor },
  { nome: 'data combinada nos próximos 30 dias', pontos: 20, se: (n, h) => n.previsao && dias(h, n.previsao) >= 0 && dias(h, n.previsao) <= 30 },
  { nome: 'contato nos últimos 7 dias', pontos: 20, se: (n, h) => dias(n.ultimoContato, h) <= 7 },
];

// Chance vem de sinais do cliente, não da etapa. Urgência cresce com o silêncio, até 21 dias; depois disso, o negócio esfriou.
function priorizar(negocios, hoje) {
  return negocios.map((n) => {
    const presentes = SINAIS.filter((s) => s.se(n, hoje));
    const forca = presentes.reduce((s, x) => s + x.pontos, 0);
    const parado = dias(n.ultimoContato, hoje);
    const urgencia = parado > 21 ? 0.5 : 1 + parado / 21;
    return { id: n.id, empresa: n.empresa, valor: n.valor, forca, parado, prioridade: Math.round(((n.valor || 0) * (forca / 100) * urgencia) / 100) / 10, porque: presentes.map((s) => s.nome), falta: SINAIS.filter((s) => !presentes.includes(s)).map((s) => s.nome) };
  }).sort((a, b) => b.prioridade - a.prioridade);
}

function resumoSemanal(negocios, hoje) {
  const achados = conferirDados(negocios, hoje);
  const suspeitos = new Set(achados.filter((a) => /repetir|confirmar|sem valor/.test(a.problema)).map((a) => a.id));
  const confiaveis = negocios.filter((n) => !suspeitos.has(n.id));
  const soma = (l) => l.reduce((s, n) => s + (n.valor || 0), 0);
  const parados = confiaveis.filter((n) => dias(n.ultimoContato, hoje) > 14);
  return {
    total: soma(negocios), confiavel: soma(confiaveis), aConfirmar: suspeitos.size,
    parado: { negocios: parados.length, valor: soma(parados) },
    agir: priorizar(confiaveis, hoje).slice(0, 3), achados,
  };
}

// Cinco linhas para o Head Comercial. Sem IA já funciona; com IA, ela reescreve estas linhas sem mudar número.
function emCincoLinhas(r) {
  const reais = (v) => `R$ ${v.toLocaleString('pt-BR')}`;
  return [
    `Funil: ${reais(r.total)} registrados, ${reais(r.confiavel)} sem pendência de cadastro. ${r.aConfirmar} negócios precisam de confirmação antes de entrar na previsão.`,
    `Agir primeiro: ${r.agir.map((a) => `${a.empresa} (${reais(a.valor)}, ${a.parado} dias sem contato)`).join('; ')}.`,
    `Por que ${r.agir[0].empresa}: ${r.agir[0].porque.join(' e ')}.`,
    `Acompanhamento: ${r.parado.negocios} negócios sem contato há mais de 14 dias, somando ${reais(r.parado.valor)}.`,
    `Risco: ${r.achados.filter((a) => /decisor|passou/.test(a.problema)).length} negócios com data vencida ou proposta sem decisor.`,
  ];
}

// Trava para o texto da IA: todo número escrito precisa existir no resumo calculado.
function numerosConferem(texto, linhas) {
  const numeros = (t) => (t.match(/\d[\d.]*(?:,\d+)?/g) || []).map((n) => n.replace(/[.,]$/, ''));
  const permitidos = new Set(numeros(linhas.join(' ')));
  const estranhos = numeros(texto).filter((n) => !permitidos.has(n));
  return { ok: estranhos.length === 0, estranhos };
}

module.exports = { conferirDados, priorizar, resumoSemanal, emCincoLinhas, numerosConferem };
