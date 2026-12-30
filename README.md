# Radar do funil: o que conferir, onde agir e o que dizer ao Head Comercial

> Nasceu de um case ao vivo de processo seletivo, com tela compartilhada e IA liberada (Claude). A base, os nomes e os valores originais pertencem à empresa e não estão aqui. **O radar em código foi construído depois, com dados fictícios.**

## Em um minuto

O funil de exemplo mostra **R$ 993 mil**. Depois da conferência, **R$ 325 mil não têm pendência de cadastro.** O resto está em um valor fora do padrão e em uma empresa que parece repetida. Um terceiro negócio está sem valor preenchido.

"Sem pendência" não é previsão de venda. Nesse grupo ainda há um negócio de R$ 95 mil com data vencida e sem decisor, que aparece na linha de risco.

Quem ordena por tamanho começaria a semana pelo maior negócio, que é justamente o que precisa ser confirmado.

![Funil por negócio](imagens/funil.svg)

## O que o Head recebe toda segunda

> Funil: R$ 993.000 registrados, R$ 325.000 sem pendência de cadastro. 3 negócios precisam de confirmação antes de entrar na previsão.
> Agir primeiro: Empresa Alfa (R$ 48.000, 6 dias sem contato); Empresa Zeta (R$ 72.000, 18 dias sem contato); Empresa Teta (R$ 54.000, 17 dias sem contato).
> Por que Empresa Alfa: pediu proposta, contrato ou próxima reunião e decisor na conversa e data combinada nos próximos 30 dias e contato nos últimos 7 dias.
> Acompanhamento: 3 negócios sem contato há mais de 14 dias, somando R$ 221.000.
> Risco: 3 negócios com data vencida ou proposta sem decisor.

Cinco linhas, gerado pelo código. Se ele quiser saber mais, abre o CRM.

## Como a prioridade é calculada

**Valor × força dos sinais × urgência.**

| Sinal | Pontos |
|---|---|
| Pediu proposta, contrato ou próxima reunião | 35 |
| Decisor na conversa | 25 |
| Data combinada nos próximos 30 dias | 20 |
| Contato nos últimos 7 dias | 20 |

- **Não uso a etapa do funil.** A etapa diz o que o vendedor moveu. O sinal diz o que o cliente fez.
- **A urgência cresce com o silêncio até 21 dias e depois cai.** Antes disso, um contato salva. Depois, é reativação, com outra abordagem.
- **Os pontos são hipótese inicial.** Depois de um trimestre, comparo com o que fechou e ajusto.

## Onde a IA entra e onde não entra

```mermaid
flowchart LR
  C[(CRM)] --> Q[Conferir dados]
  Q --> R[Regras: risco e prioridade]
  R --> S[Cinco linhas calculadas]
  S --> IA[IA melhora a redação]
  IA --> T{Todo número existe no cálculo?}
  T -- Sim --> H[Head Comercial]
  T -- Não --> S
```

O cálculo é regra. A IA só redige, e uma trava recusa o texto se aparecer qualquer número que não foi calculado. Sem IA, o resumo sai do mesmo jeito. É assim que um modelo fora do ar não vira segunda-feira sem radar.

Próxima etapa, depois de o radar virar hábito: a IA lê e-mail, agenda e transcrição e **sugere** atualização de campo. O executivo aprova antes de o CRM mudar.

## Opções de implementação

| Opção | Quando faz sentido | Limite |
|---|---|---|
| Nativa do CRM | Dados já no CRM e regra simples | Repetição e texto livre |
| n8n ou Make com modelo de linguagem | Mais de uma fonte e resumo escrito | Precisa de dono técnico |
| Agente que lê interações | Processo básico já em uso | Sem processo, automatiza a bagunça |

## O que foi feito no case ao vivo

Qualidade dos dados, três oportunidades para agir primeiro, resumo de até cinco linhas para o Head Comercial e proposta do radar semanal.

## Executar

```bash
npm run relatorio   # resumo, achados, prioridade e gráfico
npm test            # 7 testes
```

Node.js 20 ou mais novo, sem dependências.

## Limites

- Nove negócios fictícios, para dar para conferir na mão.
- "Pode repetir" é suspeita, não conclusão. Matriz e filial têm nome parecido.
- A chamada ao modelo e o envio não estão no código. A trava de números está.
