'use client';

import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { useActionState, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import type { Option } from '@/config/briefing';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/TextField';
import {
  LIMITS,
  readBriefing,
  validateBriefing,
  type BriefingErrors,
} from '@/lib/briefing/validate';
import { cn } from '@/lib/cn';
import { submitBriefing, type BriefingState } from './actions';

/**
 * Formulário de contato em 3 passos (2026-12-02, pedido da usuária: mais simples e fácil):
 *   1. o que você quer construir (cartões; um toque escolhe e avança)
 *   2. nome + um canal de retorno (WhatsApp OU e-mail, num campo só)
 *   3. conversa livre, opcional, e enviar.
 * Funciona sem JS: o HTML tem os 3 passos numa página curta (os botões de navegação e o indicador
 * somem com `scripting: none`) e o envio é a Server Function via <form action>. Com JS, mostra um
 * passo por vez. A validação final é sempre no servidor.
 */

const LAST = 2;

/** Serviços que viram linhas grandes no passo 1; o resto (mais de um, orientação) fica discreto. */
const MAIN = ['web', 'digital-product', 'automation', 'intelligence'];

/** Linha de apoio de cada cartão do passo 1 (as chaves são as de `config/briefing.ts`). */
const HINTS: Record<string, string> = {
  web: 'Institucional, campanha, vitrine',
  'digital-product': 'Plataformas, painéis, aplicativos',
  automation: 'Processos e integrações sem retrabalho',
  intelligence: 'Assistentes, agentes e análise',
  multiple: 'Um projeto que junta frentes',
  guidance: 'Conversamos e desenhamos o caminho',
};

/** Só com JS: esconde o passo inativo. Sem JS (ou antes de hidratar) os 3 aparecem. */

type Props = {
  options: { projectTypes: Option[]; budgetRanges: Option[] };
  privacy: { href: string; available: boolean };
};

export function BriefingForm({ options, privacy }: Props) {
  const [state, action, pending] = useActionState<BriefingState, FormData>(submitBriefing, {
    status: 'idle',
  });

  if (state.status === 'sent') {
    return (
      <div
        role="status"
        className="nodo-enter-up flex flex-col gap-4"
        style={{ ['--enter-delay' as string]: '0ms' }}
      >
        <p className="font-mono text-label text-accent-detail uppercase">Mensagem enviada</p>
        <p className="font-display text-[clamp(2rem,3.6vw,3.5rem)] leading-[0.95] font-bold tracking-[-0.045em]">
          Recebemos. Obrigado<span className="text-accent-detail">.</span>
        </p>
        <p className="max-w-md text-body text-muted">{state.message}</p>
      </div>
    );
  }

  return (
    <Steps
      key={state.nonce ?? 0}
      state={state}
      action={action}
      pending={pending}
      options={options}
      privacy={privacy}
    />
  );
}

/** Passo que contém o primeiro erro devolvido pelo servidor (0 se não houve resposta ainda). */
function stepOf(state: BriefingState): number {
  const e = state.errors ?? {};
  if (e.projectType) return 0;
  if (e.name || e.contact) return 1;
  return state.status === 'idle' ? 0 : LAST;
}

function Steps({
  state,
  action,
  pending,
  options,
  privacy,
}: Props & {
  state: BriefingState;
  action: (formData: FormData) => void;
  pending: boolean;
}) {
  const v = state.values ?? {};
  const main = options.projectTypes.filter((o) => MAIN.includes(o.value));
  const rest = options.projectTypes.filter((o) => !MAIN.includes(o.value));
  const [step, setStep] = useState(() => stepOf(state));
  const [chosen, setChosen] = useState(v.projectType ?? '');
  const [local, setLocal] = useState<BriefingErrors>({});
  const [hint, setHint] = useState(true);
  const err: BriefingErrors = { ...state.errors, ...local };

  const formRef = useRef<HTMLFormElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const stampRef = useRef<HTMLInputElement>(null);
  const titles = useRef<(HTMLLegendElement | null)[]>([]);
  const mounted = useRef(false);
  const byKeyboard = useRef(false);
  const advance = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Carimbo de abertura (antispam): só existe com JS; o servidor ignora quando ausente.
  useEffect(() => {
    if (stampRef.current) stampRef.current.value = String(Date.now());
    return () => clearTimeout(advance.current);
  }, []);

  // Resposta do servidor: o foco vai para o aviso.
  useEffect(() => {
    if (state.status !== 'idle') statusRef.current?.focus();
  }, [state.status, state.nonce]);

  // Trocou de passo: o foco vai para a pergunta (não na 1ª renderização).
  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    titles.current[step]?.focus();
  }, [step]);

  const next = () => {
    const form = formRef.current;
    if (!form) return;
    const values = readBriefing((key) => new FormData(form).get(key));
    const all = validateBriefing(values, options);
    const own: BriefingErrors =
      step === 0 ? { projectType: all.projectType } : { name: all.name, contact: all.contact };
    const cleaned = Object.fromEntries(Object.entries(own).filter(([, m]) => m)) as BriefingErrors;
    setLocal(cleaned);
    if (Object.keys(cleaned).length === 0) setStep((s) => Math.min(s + 1, LAST));
  };

  const back = () => {
    setLocal({});
    setStep((s) => Math.max(s - 1, 0));
  };

  const onChoose = (value: string) => {
    setChosen(value);
    setLocal({});
    // setas do teclado só escolhem; o clique (ou toque) escolhe e avança
    if (byKeyboard.current) {
      byKeyboard.current = false;
      return;
    }
    clearTimeout(advance.current);
    advance.current = setTimeout(() => setStep(1), 260);
  };

  const onKeyDownChoice = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key.startsWith('Arrow')) byKeyboard.current = true;
    else if (event.key === 'Enter' && chosen) {
      event.preventDefault();
      next();
    }
  };

  // Enter num campo do passo 2 vai para o próximo passo em vez de enviar.
  const onKeyDownField = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' && step < LAST) {
      event.preventDefault();
      next();
    }
  };

  const stepProps = (index: number) =>
    ({
      'data-active': step === index,
      className: cn(
        'm-0 min-w-0 flex-col gap-8 border-0 p-0',
        'flex',
        '[@media_(scripting:enabled)]:data-[active=false]:hidden',
        step === index && 'nodo-enter-up',
      ),
      style: { ['--enter-delay' as string]: '0ms' },
    }) as const;

  const legend = (index: number, text: string) => (
    <legend
      ref={(node) => {
        titles.current[index] = node;
      }}
      tabIndex={-1}
      className="mb-8 font-display text-[clamp(1.75rem,3vw,2.75rem)] leading-[0.95] font-bold tracking-[-0.045em] outline-none"
    >
      {text}
    </legend>
  );

  return (
    <form
      ref={formRef}
      action={action}
      noValidate
      onSubmit={(event) => {
        // com JS, só o último passo envia (Enter nos anteriores avança)
        if (step < LAST) {
          event.preventDefault();
          next();
        }
      }}
      className="flex flex-col gap-10"
    >
      {/* indicador: só com JS */}
      <div className={cn('flex items-center gap-4', '[@media_(scripting:none)]:hidden')}>
        <p className="font-mono text-label text-muted uppercase">
          Passo {step + 1} de {LAST + 1}
        </p>
        <div className="flex flex-1 gap-1" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className={cn(
                'h-px flex-1 transition-colors duration-standard ease-out',
                i <= step ? 'bg-accent-detail' : 'bg-line',
              )}
            />
          ))}
        </div>
      </div>

      {/* resposta do servidor — região anunciada e focada */}
      <div
        ref={statusRef}
        tabIndex={-1}
        role="status"
        aria-live="polite"
        className={cn(
          'outline-none empty:hidden',
          state.status !== 'idle' && 'border-l-2 py-1 pl-4',
          state.status === 'unavailable' && 'border-accent-detail',
          (state.status === 'invalid' || state.status === 'failed') && 'border-error',
        )}
      >
        {state.message ? (
          <p
            className={cn(
              'text-body font-medium',
              (state.status === 'invalid' || state.status === 'failed') && 'text-error',
            )}
          >
            {state.message}
          </p>
        ) : null}
      </div>

      {/* 1 · o que construir */}
      <fieldset
        {...stepProps(0)}
        aria-describedby={err.projectType ? 'briefing-projectType-error' : undefined}
      >
        {legend(0, 'O que você quer construir?')}
        {/* os 4 serviços: linhas grandes, em tipo de cartaz */}
        <div
          data-hint={hint && !chosen ? 'on' : 'off'}
          onPointerEnter={() => setHint(false)}
          onPointerLeave={() => setHint(true)}
          onFocusCapture={() => setHint(false)}
          onBlurCapture={() => setHint(true)}
          className="flex flex-col border-b border-line"
        >
          {main.map((o, i) => (
            <label
              key={o.value}
              style={{ ['--i' as string]: i }}
              onPointerDown={() => (byKeyboard.current = false)}
              className={cn(
                'choice-row group/choice flex min-h-control cursor-pointer items-baseline gap-5 border-t border-line py-5 transition-[padding,color] duration-standard ease-out hover:pl-3',
                'has-checked:pl-3 has-checked:text-accent-detail',
                'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus',
              )}
            >
              <input
                type="radio"
                name="projectType"
                value={o.value}
                checked={chosen === o.value}
                onChange={() => onChoose(o.value)}
                onKeyDown={onKeyDownChoice}
                className="sr-only"
              />
              <span aria-hidden="true" className="w-7 shrink-0 font-mono text-label text-muted">
                {String(i + 1).padStart(2, '0')}
              </span>
              <span className="font-display text-[clamp(1.5rem,2.8vw,2.5rem)] leading-none font-bold tracking-[-0.04em]">
                {o.label}
              </span>
              <span className="ml-auto hidden text-small text-muted md:block">
                {HINTS[o.value] ?? ''}
              </span>
              <ArrowUpRight
                aria-hidden="true"
                strokeWidth={1.5}
                className="choice-arrow size-5 shrink-0 self-center opacity-0 transition-opacity duration-fast ease-out group-hover/choice:opacity-100 group-has-checked/choice:opacity-100"
              />
            </label>
          ))}
        </div>
        {/* saídas discretas, para quem não cabe numa só */}
        <div className="flex flex-wrap gap-3">
          {rest.map((o) => (
            <label
              key={o.value}
              onPointerDown={() => (byKeyboard.current = false)}
              className={cn(
                'flex min-h-control cursor-pointer items-center rounded-sm border border-control px-4 py-2 text-small transition-colors duration-fast ease-out hover:border-fg',
                'has-checked:border-accent-border has-checked:bg-accent has-checked:text-on-accent',
                'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus',
              )}
            >
              <input
                type="radio"
                name="projectType"
                value={o.value}
                checked={chosen === o.value}
                onChange={() => onChoose(o.value)}
                onKeyDown={onKeyDownChoice}
                className="sr-only"
              />
              {o.label}
            </label>
          ))}
        </div>
        {err.projectType ? (
          <p id="briefing-projectType-error" className="text-small text-error">
            {err.projectType}
          </p>
        ) : null}
        <div className={cn('flex', '[@media_(scripting:none)]:hidden')}>
          <Button type="button" variant="secondary" arrow onClick={next} disabled={!chosen}>
            Continuar
          </Button>
        </div>
      </fieldset>

      {/* 2 · nome + canal de retorno */}
      <fieldset {...stepProps(1)}>
        {legend(1, 'Como falamos com você?')}
        <div className="grid gap-6 md:grid-cols-2">
          <TextField
            id="briefing-name"
            name="name"
            label="Seu nome"
            autoComplete="name"
            required
            maxLength={LIMITS.name.max}
            defaultValue={v.name}
            error={err.name}
            onKeyDown={onKeyDownField}
            onChange={() => local.name && setLocal((l) => ({ ...l, name: undefined }))}
          />
          <TextField
            id="briefing-contact"
            name="contact"
            label="WhatsApp ou e-mail"
            hint="Basta um dos dois. É por ele que respondemos."
            required
            maxLength={LIMITS.email.max}
            defaultValue={v.email || v.whatsapp}
            error={err.contact}
            onKeyDown={onKeyDownField}
            onChange={() => local.contact && setLocal((l) => ({ ...l, contact: undefined }))}
          />
        </div>
        <div
          className={cn('flex flex-wrap items-center gap-4', '[@media_(scripting:none)]:hidden')}
        >
          <Button type="button" variant="secondary" arrow onClick={next}>
            Continuar
          </Button>
          <Button type="button" variant="text" onClick={back}>
            Voltar
          </Button>
        </div>
      </fieldset>

      {/* 3 · conversa livre (opcional) + enviar */}
      <fieldset {...stepProps(2)}>
        {legend(2, 'Quer contar mais?')}
        <TextField
          id="briefing-description"
          name="description"
          multiline
          rows={5}
          label="Sua ideia, em poucas palavras (opcional)"
          hint="Pode pular. Conversamos sobre os detalhes depois."
          maxLength={LIMITS.description.max}
          defaultValue={v.description}
          error={err.description}
        />

        {/* antispam: honeypot invisível + carimbo de abertura */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label htmlFor="briefing-website">Não preencha este campo</label>
          <input
            id="briefing-website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
          />
        </div>
        <input ref={stampRef} type="hidden" name="startedAt" defaultValue="" />

        <div className="flex flex-wrap items-center gap-4">
          <Button type="submit" arrow loading={pending}>
            {pending ? 'Enviando…' : 'Enviar'}
          </Button>
          <Button
            type="button"
            variant="text"
            onClick={back}
            className={'[@media_(scripting:none)]:hidden'}
          >
            Voltar
          </Button>
        </div>
        <p className="max-w-md text-small text-muted">
          Usamos seus dados só para responder a este contato
          {privacy.available ? (
            <>
              {' '}
              (
              <Link href={privacy.href} className="underline underline-offset-4">
                Política de Privacidade
              </Link>
              ).
            </>
          ) : (
            <> (política de privacidade em preparação).</>
          )}
        </p>
      </fieldset>
    </form>
  );
}
