/**
 * Formulário de briefing (/contact) — opções configuráveis.
 *
 * ⚠️ Faixas de investimento são uma PROPOSTA (Etapa 4), pendente de confirmação pela WIDOO.
 * Ajuste aqui: o formulário e a validação no servidor leem estas listas.
 * `value`s são estáveis (chaves para o CRM próprio da WIDOO); só os `label`s são texto de interface.
 *
 * Entrega: `BRIEFING_WEBHOOK_URL` (n8n, CRM ou serviço de e-mail) — ver src/lib/briefing/deliver.ts.
 * Sem a variável, o site informa que o recebimento ainda não está disponível.
 */

export type Option = { value: string; label: string };

export const briefingConfig = {
  /** Tipo de solução desejada (reestruturação de 2026-11-30). */
  projectTypes: [
    { value: 'web', label: 'Site ou landing page' },
    { value: 'digital-product', label: 'Sistema ou produto digital' },
    { value: 'automation', label: 'Automação' },
    { value: 'intelligence', label: 'Inteligência artificial' },
    { value: 'multiple', label: 'Mais de uma solução' },
    { value: 'guidance', label: 'Ainda não sei, preciso de orientação' },
  ],
  budgetRanges: [
    { value: 'ate-10k', label: 'Até R$ 10 mil' },
    { value: '10k-30k', label: 'R$ 10 mil a R$ 30 mil' },
    { value: '30k-80k', label: 'R$ 30 mil a R$ 80 mil' },
    { value: '80k-mais', label: 'Acima de R$ 80 mil' },
    { value: 'nao-sei', label: 'Ainda não sei' },
  ],
} satisfies Record<string, Option[]>;

/** O recebimento está configurado? (avaliado no servidor, no build/requisição) */
export function briefingDeliveryConfigured(): boolean {
  return Boolean(process.env.BRIEFING_WEBHOOK_URL);
}
