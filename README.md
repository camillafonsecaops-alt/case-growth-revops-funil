# Case de Growth e RevOps: leitura de um funil comercial B2B

Case ao vivo de processo seletivo, com tela compartilhada e uso de IA liberado (Claude).

A base, os nomes dos clientes e os valores não estão neste repositório, porque pertencem à empresa.

## O que o trabalho cobriu
1. **Qualidade dos dados:** valores fora do padrão, possíveis duplicidades e etapas incoerentes, antes de concluir qualquer coisa.
2. **Priorização:** três oportunidades para agir primeiro, pelo sinal recente do cliente e pelo tempo sem contato.
3. **Resumo para o Head Comercial:** até 5 linhas com tamanho do funil, oportunidades, problema de acompanhamento e risco.
4. **Proposta de automação:** radar semanal do funil.

## Radar semanal do funil (proposta, não construída)
- **O que faz:** lê o funil no CRM e, toda segunda, envia a situação, as oportunidades, os riscos e os dados a confirmar.
- **Quem usa:** o Head Comercial, para decidir onde o time deve agir.
- **Próximo passo:** a IA lê e-mails, agenda e transcrições e sugere atualizações ao executivo, que aprova antes de o CRM mudar.
- **Cuidados:** nada vai ao CRM ou ao cliente sem aprovação, e dados sensíveis ficam de fora.

## Critérios de prioridade usados
Sinal explícito de avanço, acesso a quem decide, data combinada e dias sem contato.

## Fluxo da automação
```mermaid
flowchart LR
  C[(CRM)] --> L[Leitura do funil]
  M[E-mails, agenda e transcrições] -.depois.-> IA[IA sugere atualização]
  IA -.-> A[Executivo revisa e aprova] -.-> C
  L --> R[Regras: parado, sem decisor, sem próximo passo]
  R --> S[Resumo semanal ao Head]
```

## Opções de implementação
| Opção | Como | Quando faz sentido |
|---|---|---|
| Nativa do CRM | Workflows, propriedades e e-mail agendado | Regras simples e dados já no CRM |
| Orquestrador (n8n ou Make) e LLM | Coleta, aplica regras e redige o resumo | Várias fontes e texto livre |
| Agente com leitura de interações | Sugere campos e follow-ups com a fonte | Depois de o processo básico estar em uso |

Em todas, o cálculo de risco fica em regra, a IA redige e sugere, e uma pessoa aprova o que altera o CRM.
