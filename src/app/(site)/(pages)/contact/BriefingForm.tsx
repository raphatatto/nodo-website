'use client';

import Link from 'next/link';
import {
  Check,
  Compass,
  Globe,
  Layers,
  LayoutDashboard,
  Sparkles,
  Workflow,
  type LucideIcon,
} from 'lucide-react';
import {
  useActionState,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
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
 * Formulário de contato em 3 passos, em estilo checkout (2026-12-05, pedido da usuária: mais
 * simples, passos e progresso claros, menos botões):
 *   1. Projeto — o que você quer construir (cartões de seleção com ícone; um só botão "Continuar")
 *   2. Contato — nome + WhatsApp (só WhatsApp desde 2026-12-05, pedido da usuária)
 *   3. Detalhes — conversa livre, opcional, e enviar.
 * No topo, os 3 passos com nome (feito ✓, atual, próximo) e uma barra de progresso; os passos já
 * feitos são clicáveis para voltar. Funciona sem JS: o HTML tem os 3 passos numa página (o
 * indicador e os botões de navegação somem com `scripting: none`) e o envio é a Server Function
 * via <form action>. Com JS, um passo por vez. A validação final é sempre no servidor.
 */

const STEPS = ['Projeto', 'Contato', 'Detalhes'] as const;
const LAST = STEPS.length - 1;

/** Ícone e linha de apoio de cada opção do passo 1 (as chaves são as de `config/briefing.ts`). */
const CHOICES: Record<string, { icon: LucideIcon; hint: string }> = {
  web: { icon: Globe, hint: 'Institucional, campanha, vitrine' },
  'digital-product': { icon: LayoutDashboard, hint: 'Plataformas, painéis, aplicativos' },
  automation: { icon: Workflow, hint: 'Processos e integrações sem retrabalho' },
  intelligence: { icon: Sparkles, hint: 'Assistentes, agentes e análise' },
  multiple: { icon: Layers, hint: 'Um projeto que junta frentes' },
  guidance: { icon: Compass, hint: 'Conversamos e desenhamos o caminho' },
};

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
        className="widoo-enter-up flex flex-col gap-4"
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
  if (e.name || e.whatsapp) return 1;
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
  const [step, setStep] = useState(() => stepOf(state));
  const [chosen, setChosen] = useState(v.projectType ?? '');
  const [local, setLocal] = useState<BriefingErrors>({});
  const err: BriefingErrors = { ...state.errors, ...local };

  const formRef = useRef<HTMLFormElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const stampRef = useRef<HTMLInputElement>(null);
  const titles = useRef<(HTMLLegendElement | null)[]>([]);
  const mounted = useRef(false);

  // Carimbo de abertura (antispam): só existe com JS; o servidor ignora quando ausente.
  useEffect(() => {
    if (stampRef.current) stampRef.current.value = String(Date.now());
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
      step === 0 ? { projectType: all.projectType } : { name: all.name, whatsapp: all.whatsapp };
    const cleaned = Object.fromEntries(Object.entries(own).filter(([, m]) => m)) as BriefingErrors;
    setLocal(cleaned);
    if (Object.keys(cleaned).length === 0) setStep((s) => Math.min(s + 1, LAST));
  };

  const goTo = (index: number) => {
    setLocal({});
    setStep(index);
  };

  // Enter numa opção ou num campo dos passos 1–2 avança em vez de enviar.
  const onKeyDownNext = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' && step < LAST) {
      event.preventDefault();
      next();
    }
  };

  const stepProps = (index: number) =>
    ({
      'data-active': step === index,
      className: cn(
        'm-0 flex min-w-0 flex-col gap-6 border-0 p-0',
        '[@media_(scripting:enabled)]:data-[active=false]:hidden',
        step === index && 'widoo-enter-up',
      ),
      style: { ['--enter-delay' as string]: '0ms' },
    }) as const;

  const legend = (index: number, text: string) => (
    <legend
      ref={(node) => {
        titles.current[index] = node;
      }}
      tabIndex={-1}
      className="mb-6 font-display text-[clamp(1.5rem,2.4vw,2.25rem)] leading-[1] font-bold tracking-[-0.04em] outline-none"
    >
      {/* sem JS os 3 passos aparecem juntos: o número orienta */}
      <span className="mb-2 block font-mono text-label font-normal tracking-(--tracking-label) text-muted uppercase">
        Passo {index + 1} de {STEPS.length} · {STEPS[index]}
      </span>
      {text}
    </legend>
  );

  /* "Continuar"/"Enviar" + "Voltar": o principal à direita no desktop, em cima no celular */
  const nav = (primary: ReactNode, index: number) => (
    <div className="flex flex-col-reverse gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
      {index > 0 ? (
        <Button
          type="button"
          variant="text"
          onClick={() => goTo(index - 1)}
          className="[@media_(scripting:none)]:hidden"
        >
          ← Voltar
        </Button>
      ) : (
        <span aria-hidden="true" />
      )}
      {primary}
    </div>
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
      {/* indicador de passos + barra de progresso: só com JS */}
      <nav
        aria-label="Passos do formulário"
        className="flex flex-col gap-4 [@media_(scripting:none)]:hidden"
      >
        <ol className="grid grid-cols-3 gap-2">
          {STEPS.map((name, i) => {
            const done = i < step;
            const current = i === step;
            const content = (
              <>
                <span
                  aria-hidden="true"
                  className={cn(
                    'grid size-8 shrink-0 place-items-center rounded-pill border font-mono text-label transition-colors duration-standard ease-out',
                    done && 'border-accent bg-accent text-on-accent',
                    current && 'border-accent text-accent-detail',
                    !done && !current && 'border-line text-muted',
                  )}
                >
                  {done ? <Check className="size-4" strokeWidth={2} /> : i + 1}
                </span>
                <span
                  className={cn(
                    'text-small',
                    current ? 'font-semibold text-fg' : 'text-muted',
                    done && 'group-hover/step:text-fg group-hover/step:underline',
                  )}
                >
                  {name}
                  {done ? <span className="sr-only"> (concluído, voltar)</span> : null}
                </span>
              </>
            );
            return (
              <li key={name} aria-current={current ? 'step' : undefined}>
                {done ? (
                  <button
                    type="button"
                    onClick={() => goTo(i)}
                    className="group/step flex min-h-control cursor-pointer items-center gap-3 rounded-sm text-left"
                  >
                    {content}
                  </button>
                ) : (
                  <div className="flex min-h-control items-center gap-3">{content}</div>
                )}
              </li>
            );
          })}
        </ol>
        <div
          role="progressbar"
          aria-label="Progresso"
          aria-valuemin={1}
          aria-valuemax={STEPS.length}
          aria-valuenow={step + 1}
          aria-valuetext={`Passo ${step + 1} de ${STEPS.length}`}
          className="h-1.5 overflow-hidden rounded-pill bg-border-light"
        >
          <div
            className="h-full rounded-pill bg-accent transition-[width] duration-reveal ease-out"
            style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
          />
        </div>
      </nav>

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

      {/* 1 · Projeto */}
      <fieldset
        {...stepProps(0)}
        aria-describedby={err.projectType ? 'briefing-projectType-error' : undefined}
      >
        {legend(0, 'O que você quer construir?')}
        <div className="grid gap-3 sm:grid-cols-2">
          {options.projectTypes.map((o) => {
            const choice = CHOICES[o.value];
            const Icon = choice?.icon;
            return (
              <label
                key={o.value}
                className={cn(
                  'group/choice relative flex min-h-control cursor-pointer items-start gap-4 rounded-md border border-border-light bg-white p-4 transition-[border-color,box-shadow] duration-fast ease-out hover:border-ink-muted',
                  'has-checked:border-accent has-checked:shadow-[inset_0_0_0_1px_var(--color-accent)]',
                  'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus',
                )}
              >
                <input
                  type="radio"
                  name="projectType"
                  value={o.value}
                  checked={chosen === o.value}
                  onChange={() => {
                    setChosen(o.value);
                    setLocal({});
                  }}
                  onKeyDown={onKeyDownNext}
                  className="sr-only"
                />
                {Icon ? (
                  <span
                    aria-hidden="true"
                    className="grid size-10 shrink-0 place-items-center rounded-sm bg-paper text-muted transition-colors duration-fast ease-out group-has-checked/choice:bg-accent group-has-checked/choice:text-on-accent"
                  >
                    <Icon className="size-5" strokeWidth={1.5} />
                  </span>
                ) : null}
                <span className="flex min-w-0 flex-1 flex-col gap-1 pr-6">
                  <span className="text-body font-semibold">{o.label}</span>
                  {choice ? <span className="text-small text-muted">{choice.hint}</span> : null}
                </span>
                {/* marcador de seleção, como num checkout */}
                <span
                  aria-hidden="true"
                  className="absolute top-4 right-4 grid size-5 place-items-center rounded-pill border border-control transition-colors duration-fast ease-out group-has-checked/choice:border-accent group-has-checked/choice:bg-accent"
                >
                  <Check
                    className="size-3 text-on-accent opacity-0 group-has-checked/choice:opacity-100"
                    strokeWidth={3}
                  />
                </span>
              </label>
            );
          })}
        </div>
        {err.projectType ? (
          <p id="briefing-projectType-error" className="text-small text-error">
            {err.projectType}
          </p>
        ) : null}
        <div className="[@media_(scripting:none)]:hidden">
          {nav(
            <Button type="button" arrow onClick={next}>
              Continuar
            </Button>,
            0,
          )}
        </div>
      </fieldset>

      {/* 2 · Contato */}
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
            onKeyDown={onKeyDownNext}
            onChange={() => local.name && setLocal((l) => ({ ...l, name: undefined }))}
          />
          <TextField
            id="briefing-whatsapp"
            name="whatsapp"
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            label="WhatsApp"
            hint="Com DDD. É por ele que respondemos."
            placeholder="(11) 91234-5678"
            required
            maxLength={20}
            defaultValue={v.whatsapp}
            error={err.whatsapp}
            onKeyDown={onKeyDownNext}
            onChange={() => local.whatsapp && setLocal((l) => ({ ...l, whatsapp: undefined }))}
          />
        </div>
        <div className="[@media_(scripting:none)]:hidden">
          {nav(
            <Button type="button" arrow onClick={next}>
              Continuar
            </Button>,
            1,
          )}
        </div>
      </fieldset>

      {/* 3 · Detalhes (opcional) + enviar */}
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

        {nav(
          <Button type="submit" arrow loading={pending}>
            {pending ? 'Enviando…' : 'Enviar'}
          </Button>,
          2,
        )}
        <p className="text-small text-muted">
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
