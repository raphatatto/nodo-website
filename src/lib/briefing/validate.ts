/**
 * Validação do briefing — função pura, sem dependências nem imports (roda no servidor e
 * pode ser testada direto com Node). As opções válidas vêm de src/config/briefing.ts.
 */

/**
 * Campos do payload entregue ao CRM. Desde 2026-12-02 o formulário é uma conversa de 3 passos:
 * só `projectType`, `name` e um canal de retorno (e-mail OU WhatsApp) são obrigatórios; `company` e
 * `budget` não são mais perguntados (seguem no payload, vazios, para o contrato não quebrar).
 */
export const BRIEFING_FIELDS = [
  'name',
  'company',
  'email',
  'whatsapp',
  'projectType',
  'budget',
  'description',
] as const;

export type BriefingField = (typeof BRIEFING_FIELDS)[number];
export type BriefingValues = Record<BriefingField, string>;
/** `contact` é o campo único "WhatsApp ou e-mail" da tela; vira `email` ou `whatsapp` na leitura. */
export type BriefingErrorField = BriefingField | 'contact';
export type BriefingErrors = Partial<Record<BriefingErrorField, string>>;

export type BriefingOptions = {
  projectTypes: readonly { value: string }[];
  budgetRanges: readonly { value: string }[];
};

export const LIMITS = {
  name: { min: 2, max: 120 },
  company: { max: 120 },
  email: { max: 254 },
  /** Dígitos do WhatsApp (DDD + número; com DDI 55, até 13). */
  whatsapp: { min: 10, max: 13 },
  description: { max: 4000 },
  /** Tempo mínimo (ms) entre abrir e enviar o formulário — antispam, só com JS. */
  minFillMs: 3000,
} as const;

// Formato prático de e-mail (não RFC completo): algo@dominio.tld, sem espaços.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const clean = (v: unknown) => (typeof v === 'string' ? v.trim() : '');

/** O campo único de contato: com "@" é e-mail; senão, WhatsApp (só dígitos). */
export function splitContact(raw: string): { email: string; whatsapp: string } {
  const value = raw.trim();
  if (value.includes('@')) return { email: value.toLowerCase(), whatsapp: '' };
  // só dígitos: aceita qualquer máscara digitada ("(11) 9 1234-5678", "+55 11 …")
  return { email: '', whatsapp: value.replace(/\D/g, '') };
}

export function readBriefing(get: (key: string) => unknown): BriefingValues {
  const contact = splitContact(clean(get('contact')));
  return {
    name: clean(get('name')).replace(/\s+/g, ' '),
    company: clean(get('company')).replace(/\s+/g, ' '),
    email: contact.email || clean(get('email')).toLowerCase(),
    whatsapp: contact.whatsapp || clean(get('whatsapp')).replace(/\D/g, ''),
    projectType: clean(get('projectType')),
    budget: clean(get('budget')),
    description: clean(get('description')),
  };
}

export function validateBriefing(v: BriefingValues, opts: BriefingOptions): BriefingErrors {
  const e: BriefingErrors = {};
  const oneOf = (value: string, list: readonly { value: string }[]) =>
    list.some((o) => o.value === value);

  if (v.name.length < LIMITS.name.min) e.name = 'Informe seu nome.';
  else if (v.name.length > LIMITS.name.max) e.name = `Use até ${LIMITS.name.max} caracteres.`;

  if (v.company.length > LIMITS.company.max)
    e.company = `Use até ${LIMITS.company.max} caracteres.`;

  // um canal de retorno basta: e-mail OU WhatsApp (o que foi informado precisa estar correto)
  const emailOk = v.email.length <= LIMITS.email.max && EMAIL.test(v.email);
  const whatsappOk =
    v.whatsapp.length >= LIMITS.whatsapp.min && v.whatsapp.length <= LIMITS.whatsapp.max;
  if (!v.email && !v.whatsapp) e.contact = 'Informe um WhatsApp ou e-mail para retorno.';
  else if (v.email && !emailOk) e.contact = 'Confira o e-mail (ex.: nome@empresa.com.br).';
  else if (v.whatsapp && !whatsappOk) e.contact = 'Confira o número com DDD (ex.: 11 91234-5678).';

  if (!oneOf(v.projectType, opts.projectTypes))
    e.projectType = 'Escolha o que você quer construir.';
  if (v.budget && !oneOf(v.budget, opts.budgetRanges)) e.budget = 'Escolha uma faixa da lista.';

  // a descrição é opcional e sem mínimo: só o teto
  if (v.description.length > LIMITS.description.max)
    e.description = `Use até ${LIMITS.description.max} caracteres.`;

  return e;
}

/** Sinais de envio automatizado: honeypot preenchido ou envio rápido demais. */
export function looksAutomated(honeypot: unknown, startedAt: unknown, now: number): boolean {
  if (clean(honeypot)) return true;
  const t = Number(startedAt);
  // Sem JS o carimbo não existe: aí vale só o honeypot (não bloquear quem navega sem JS).
  if (!Number.isFinite(t) || t <= 0) return false;
  return now - t < LIMITS.minFillMs;
}
