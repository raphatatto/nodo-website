'use client';

import { ArrowUp } from 'lucide-react';
import { useCallback, useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { Keyboard } from './Keyboard';
import { charToCode, resolveKeyCode, type KeyDef } from './keyboard-layout';

/** Tempo mínimo (ms) que a tecla fica acesa, mesmo num toque rápido. */
const HOLD = 180;

type Message = { id: number; role: 'user' | 'notice'; text: string };

/*
 * Chat da Widoo.AI (2026-12-01). A IA ainda não está ligada: cada mensagem recebe um aviso honesto
 * de "em breve" (nunca uma resposta inventada). O teclado HTML abaixo reage ao que se digita —
 * teclado físico (pelo `code` da tecla), teclado virtual do celular (pelo caractere que entrou no
 * campo) ou clique nas teclas da tela.
 */
export function WidooAIChat() {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const nextId = useRef(1);
  const releaseTimers = useRef(new Map<string, number>());
  const downSince = useRef(new Map<string, number>());

  const [value, setValue] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [pressed, setPressed] = useState<ReadonlySet<string>>(() => new Set());

  const press = useCallback((code: string) => {
    const timer = releaseTimers.current.get(code);
    if (timer) window.clearTimeout(timer);
    downSince.current.set(code, performance.now());
    setPressed((prev) => (prev.has(code) ? prev : new Set(prev).add(code)));
  }, []);

  const release = useCallback((code: string) => {
    const since = downSince.current.get(code) ?? 0;
    const wait = Math.max(0, HOLD - (performance.now() - since));
    const timer = window.setTimeout(() => {
      releaseTimers.current.delete(code);
      setPressed((prev) => {
        if (!prev.has(code)) return prev;
        const next = new Set(prev);
        next.delete(code);
        return next;
      });
    }, wait);
    releaseTimers.current.set(code, timer);
  }, []);

  /** Toque curto: acende e apaga sozinho (teclado virtual e clique). */
  const tap = useCallback(
    (code: string) => {
      press(code);
      release(code);
    },
    [press, release],
  );

  // teclado físico: vale com o foco em qualquer lugar da página
  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      const code = resolveKeyCode(e.code, e.key);
      if (code) press(code);
    };
    const onUp = (e: KeyboardEvent) => {
      const code = resolveKeyCode(e.code, e.key);
      if (code) release(code);
    };
    const timers = releaseTimers.current;
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [press, release]);

  // nova mensagem: rola a conversa até o fim
  useEffect(() => {
    listRef.current?.lastElementChild?.scrollIntoView({ block: 'nearest' });
  }, [messages]);

  const send = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setMessages((prev) => [
      ...prev,
      { id: nextId.current++, role: 'user', text: trimmed },
      {
        id: nextId.current++,
        role: 'notice',
        text: 'A Widoo.AI ainda está em construção — em breve vou responder de verdade por aqui.',
      },
    ]);
    setValue('');
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    send(value);
  };

  const onChange = (next: string) => {
    // teclado virtual (celular): não manda `code`; acende pela letra que entrou
    if (next.length > value.length) {
      const code = charToCode(next.slice(-1));
      if (code) tap(code);
    }
    setValue(next);
  };

  const onKeyClick = (key: KeyDef) => {
    tap(key.code);
    if (key.code === 'Backspace') setValue((v) => v.slice(0, -1));
    else if (key.code === 'Enter') send(value);
    else if (key.char) setValue((v) => v + key.char);
    inputRef.current?.focus();
  };

  return (
    <div className="flex flex-col gap-8 lg:gap-10">
      {messages.length > 0 ? (
        <ol
          ref={listRef}
          aria-live="polite"
          className="mx-auto flex max-h-[32svh] w-full max-w-3xl flex-col gap-3 overflow-y-auto"
        >
          {messages.map((m) =>
            m.role === 'user' ? (
              <li
                key={m.id}
                className="max-w-[85%] self-end rounded-md bg-navy px-4 py-3 text-body text-white"
              >
                {m.text}
              </li>
            ) : (
              <li
                key={m.id}
                className="max-w-[85%] self-start rounded-md border border-line bg-surface px-4 py-3 text-body text-muted"
              >
                <span className="mb-1 block font-mono text-label text-fg uppercase">Widoo.AI</span>
                {m.text}
              </li>
            ),
          )}
        </ol>
      ) : null}

      {/* campo no estilo da barra de endereço da referência */}
      <form
        onSubmit={onSubmit}
        className="mx-auto flex w-full max-w-3xl items-center gap-2 rounded-md border border-line bg-surface p-2 pl-4 shadow-[0_18px_40px_-24px_rgb(0_0_0/0.35)] focus-within:ring-2 focus-within:ring-focus"
      >
        <label htmlFor={inputId} className="sr-only">
          Mensagem para a Widoo.AI
        </label>
        <input
          ref={inputRef}
          id={inputId}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete="off"
          placeholder="Pergunte qualquer coisa para a WIDOO…"
          className="min-h-control min-w-0 flex-1 bg-transparent text-body-lg text-fg outline-none placeholder:text-muted"
        />
        <button
          type="submit"
          aria-label="Enviar mensagem"
          disabled={!value.trim()}
          className="grid size-11 shrink-0 place-items-center rounded-sm bg-navy text-white transition-colors duration-fast hover:bg-navy-hover disabled:opacity-40"
        >
          <ArrowUp aria-hidden="true" className="size-5" />
        </button>
      </form>

      <Keyboard pressed={pressed} onKeyClick={onKeyClick} />
    </div>
  );
}
