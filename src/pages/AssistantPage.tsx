import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  BookOpen,
  Bot,
  Info,
  Lock,
  MessageSquare,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserRound,
  Wrench,
} from 'lucide-react';
import { ApiError, type Capabilities } from '../../shared/types';
import { apiGet, apiPost, errorMessage, isAbortError } from '../lib/api';
import { PageHead } from '../components/ui';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  error?: boolean;
  notice?: string;
  sources?: string[];
  model?: string | null;
  providerLabel?: string;
}

interface ChatResponse {
  answer: string;
  model: string | null;
  providerLabel: string;
  sources: string[];
  notice: string;
}

const SUGGESTIONS = [
  'Welche Motorräder sind im Katalog hinterlegt?',
  'Wie funktioniert das Kompatibilitätssystem?',
  'Welche Teile sind für die Rieju MRT 50 SM Trophy Mirage als Test hinterlegt?',
  'Welche technischen Leistungsdaten sind für die Modelle bekannt?',
  'Was bedeuten kW, Nm und Drehmoment?',
];

const MAX_LENGTH = 4000;

export function AssistantPage() {
  const [capabilities, setCapabilities] = useState<Capabilities | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [inputError, setInputError] = useState<string | null>(null);

  const chatScrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const counterRef = useRef(0);

  useEffect(() => {
    const controller = new AbortController();
    apiGet<Capabilities>('/api/capabilities', controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setCapabilities(data);
      })
      .catch((err) => {
        if (isAbortError(err)) return;
        setCapabilities(null);
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const node = chatScrollRef.current;
    if (!node) return;
    node.scrollTo({ top: node.scrollHeight, behavior: 'smooth' });
  }, [messages, sending]);

  const ai = capabilities?.ai ?? null;
  const configured = ai?.configured === true;

  const nextId = () => {
    counterRef.current += 1;
    return `msg-${counterRef.current}`;
  };

  const sendMessage = async (override?: string) => {
    const content = (override ?? input).trim();
    if (!content) {
      setInputError('Bitte gib eine Frage oder Nachricht ein.');
      return;
    }
    if (content.length > MAX_LENGTH) {
      setInputError(`Nachrichten dürfen maximal ${MAX_LENGTH} Zeichen lang sein.`);
      return;
    }
    setInputError(null);

    const userMessage: ChatMessage = { id: nextId(), role: 'user', content };
    const history = [...messages, userMessage];
    setMessages(history);
    setInput('');
    setSending(true);

    // Only real conversation turns are sent; local status messages are never sent as assistant answers.
    const payloadMessages = history
      .filter((message) => !message.error)
      .slice(-20)
      .map((message) => ({ role: message.role, content: message.content }));

    try {
      const response = await apiPost<ChatResponse>('/api/ai/chat', { messages: payloadMessages });
      setMessages((current) => [
        ...current,
        {
          id: nextId(),
          role: 'assistant',
          content: response.answer,
          sources: response.sources,
          notice: response.notice,
          model: response.model,
          providerLabel: response.providerLabel,
        },
      ]);
    } catch (error) {
      const code = error instanceof ApiError ? error.code : undefined;
      const message = errorMessage(error);
      setMessages((current) => [
        ...current,
        {
          id: nextId(),
          role: 'assistant',
          content: message,
          error: true,
          notice:
            code === 'AI_NOT_CONFIGURED'
              ? 'Statusmeldung der Schnittstelle – keine Modellantwort. Es wurden keine Daten an einen Anbieter gesendet.'
              : code === 'AI_PROVIDER_ERROR'
                ? 'Statusmeldung der Schnittstelle – der Anbieter hat nicht geantwortet. Es wurde keine Antwort erzeugt.'
                : undefined,
        },
      ]);
      if (code === 'AI_NOT_CONFIGURED' && capabilities) {
        setCapabilities({ ...capabilities, ai: { ...capabilities.ai, configured: false, mode: 'none', model: null } });
      }
    } finally {
      setSending(false);
    }
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (sending) return;
    void sendMessage();
  };

  const useSuggestion = (text: string) => {
    setInput(text);
    setInputError(null);
    inputRef.current?.focus();
  };

  const clearChat = () => {
    setMessages([]);
    setInputError(null);
    setInput('');
  };

  return (
    <div className="assistant-page">
      <PageHead
        index="KI"
        eyebrow="KI-Assistent"
        title="Fragen. Klar eingeordnet."
        lead="Der Assistent soll technische Begriffe erklären und bei der Orientierung in Katalog, Teilebibliothek und Kompatibilität helfen. Er ist modular angebunden – und sagt ausdrücklich, wenn er nichts Belastbares weiß."
      />

      <section className="section section--tight">
        <div className="container">
          <div className="assistant-grid">
            {/* ------------------------------- Chat ------------------------------ */}
            <div className="assistant-chat surface">
              <div className="assistant-chat__head">
                <div className="row">
                  <span className="assistant-chat__avatar" aria-hidden="true">
                    <Bot size={20} />
                  </span>
                  <div className="assistant-chat__ident">
                    <strong>JO-FE Assistent</strong>
                    <span className="mono muted">Technik · Bauteile · Orientierung</span>
                  </div>
                </div>
                <div className="row assistant-chat__tools">
                  {capabilities === null ? (
                    <span className="badge">Status wird geladen …</span>
                  ) : configured ? (
                    <span className="badge badge--ok">
                      <span className="status-dot" /> Modell verbunden
                    </span>
                  ) : (
                    <span className="badge badge--warn">
                      <Lock size={12} /> nicht verbunden
                    </span>
                  )}
                  <button
                    type="button"
                    className="btn btn--ghost btn--sm"
                    onClick={clearChat}
                    disabled={messages.length === 0 && !sending}
                    title="Gesprächsverlauf leeren"
                  >
                    <Trash2 size={15} /> <span className="assistant-clear-label">Verlauf leeren</span>
                  </button>
                </div>
              </div>

              {capabilities !== null && !configured && (
                <div className="assistant-banner" role="status">
                  <Info size={17} />
                  <div>
                    <strong>Kein KI-Modell verbunden.</strong> Die Chat-Oberfläche und die Server-Schnittstelle sind vorbereitet. Ohne
                    konfigurierten Anbieter wird keine Antwort erzeugt. Wenn du eine Nachricht sendest, zeigt der Chat die ehrliche
                    Statusmeldung der API (Code <code>AI_NOT_CONFIGURED</code>). Der Betreiber kann den Adapter über{' '}
                    <code>AI_API_URL</code>, <code>AI_API_KEY</code> und <code>AI_MODEL</code> aktivieren.
                  </div>
                </div>
              )}

              <div className="assistant-messages" ref={chatScrollRef} aria-live="polite">
                {messages.length === 0 && !sending ? (
                  <div className="assistant-empty">
                    <span className="assistant-empty__icon">
                      <MessageSquare size={27} />
                    </span>
                    <h2 className="display-sm">Noch keine Unterhaltung</h2>
                    <p>
                      Stelle eine Frage zu Motorrädern, Bauteilen oder Begriffen. Der Verlauf bleibt nur in diesem Browser-Tab und wird nicht
                      serverseitig gespeichert.
                    </p>
                    {capabilities !== null && !configured && (
                      <p className="assistant-empty__hint">
                        <AlertCircle size={15} /> Ohne verbundenes Modell bleibt jede Antwort eine Statusmeldung – der Assistent erfindet
                        nichts.
                      </p>
                    )}
                  </div>
                ) : (
                  messages.map((message) => (
                    <div key={message.id} className={`chat-msg chat-msg--${message.role} ${message.error ? 'chat-msg--status' : ''}`.trim()}>
                      <span className="chat-msg__avatar" aria-hidden="true">
                        {message.role === 'user' ? <UserRound size={16} /> : message.error ? <ShieldAlert size={16} /> : <Bot size={16} />}
                      </span>
                      <div className="chat-msg__body">
                        <span className="chat-msg__author">
                          {message.role === 'user' ? 'Du' : message.error ? 'Schnittstelle · Statusmeldung' : `Assistent${message.providerLabel ? ` · ${message.providerLabel}` : ''}`}
                        </span>
                        <div className={`chat-msg__bubble ${message.error ? 'chat-msg__bubble--status' : ''}`.trim()}>
                          <p>{message.content}</p>
                          {message.notice && (
                            <p className="chat-msg__notice">
                              <Info size={14} /> {message.notice}
                            </p>
                          )}
                          {message.sources && message.sources.length > 0 && (
                            <div className="chat-msg__sources">
                              <span className="mono">
                                <BookOpen size={13} /> Quellen &amp; Einordnung
                              </span>
                              <ul>
                                {message.sources.map((source) => (
                                  <li key={source}>{source}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                          {message.model && (
                            <span className="chat-msg__model mono">
                              Modell: {message.model}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
                {sending && (
                  <div className="chat-msg chat-msg--assistant">
                    <span className="chat-msg__avatar" aria-hidden="true">
                      <Bot size={16} />
                    </span>
                    <div className="chat-msg__body">
                      <span className="chat-msg__author">Assistent</span>
                      <div className="chat-msg__bubble chat-msg__bubble--pending" role="status">
                        <span className="spinner" aria-hidden="true" />
                        <span>Anfrage an die Schnittstelle läuft …</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <form className="assistant-composer" onSubmit={submit}>
                {inputError && (
                  <span className="field__error" role="alert">
                    {inputError}
                  </span>
                )}
                <div className="assistant-composer__row">
                  <textarea
                    ref={inputRef}
                    className="textarea assistant-composer__input"
                    value={input}
                    onChange={(event) => {
                      setInput(event.target.value);
                      if (inputError) setInputError(null);
                    }}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' && !event.shiftKey) {
                        event.preventDefault();
                        if (!sending) void sendMessage();
                      }
                    }}
                    rows={2}
                    maxLength={MAX_LENGTH + 200}
                    placeholder={
                      configured
                        ? 'Frage zu Technik, Bauteilen oder Kompatibilität …'
                        : capabilities === null
                          ? 'Status wird geladen …'
                          : 'Frage eingeben – ohne Anbieter erscheint eine ehrliche Statusmeldung …'
                    }
                    aria-label="Nachricht an den Assistenten"
                  />
                  <button type="submit" className={`btn btn--primary ${sending ? 'is-loading' : ''}`} disabled={sending}>
                    {sending ? 'Sendet …' : 'Senden'}
                    {!sending && <Send size={16} />}
                  </button>
                </div>
                <div className="assistant-composer__meta">
                  <span>Enter senden · Shift+Enter neue Zeile</span>
                  <span className={input.length > MAX_LENGTH ? 'is-over' : ''}>
                    {input.length} / {MAX_LENGTH}
                  </span>
                </div>
              </form>
            </div>

            {/* ------------------------------ Sidebar ---------------------------- */}
            <aside className="assistant-side">
              <div className="surface assistant-card">
                <span className="eyebrow eyebrow--plain">Verbindungsstatus</span>
                {capabilities === null ? (
                  <p className="assistant-card__text">Der Status der KI-Schnittstelle wird geladen …</p>
                ) : configured && ai ? (
                  <>
                    <div className="assistant-status assistant-status--ok">
                      <Sparkles size={19} />
                      <div>
                        <strong>Modell verbunden</strong>
                        <span>{ai.providerLabel}</span>
                      </div>
                    </div>
                    <dl className="kv assistant-kv">
                      <dt>Adapter</dt>
                      <dd>OpenAI-kompatibel</dd>
                      <dt>Modell</dt>
                      <dd>{ai.model ?? 'nicht angegeben'}</dd>
                    </dl>
                  </>
                ) : (
                  <>
                    <div className="assistant-status assistant-status--off">
                      <Lock size={19} />
                      <div>
                        <strong>Nicht verbunden</strong>
                        <span>{ai?.providerLabel ?? 'Kein Anbieter konfiguriert'}</span>
                      </div>
                    </div>
                    <p className="assistant-card__text">
                      Der Adapter ist eingebaut, aber nicht aktiviert. Es werden keine Anfragen an Dritte gesendet. Der Betreiber richtet{' '}
                      <code>AI_API_URL</code>, <code>AI_API_KEY</code> und <code>AI_MODEL</code> in der Serverumgebung ein.
                    </p>
                  </>
                )}
              </div>

              <div className="surface assistant-card">
                <span className="eyebrow eyebrow--plain">Grundsätze</span>
                <h3>Lieber keine Antwort als eine falsche.</h3>
                <ul className="assistant-rules">
                  <li>
                    <ShieldCheck size={16} />
                    <span>Unsicherheiten und fehlende Daten werden ausdrücklich benannt.</span>
                  </li>
                  <li>
                    <Wrench size={16} />
                    <span>Keine unsicheren Montage-, Reparatur- oder Sicherheitsanweisungen. Dafür verweist der Assistent auf Herstellerunterlagen oder eine Fachwerkstatt.</span>
                  </li>
                  <li>
                    <BookOpen size={16} />
                    <span>Antworten stützen sich auf die Projekt-Datenbank und – wenn verbunden – auf allgemeines Modellwissen, das gekennzeichnet wird.</span>
                  </li>
                  <li>
                    <Info size={16} />
                    <span>Der Assistent ersetzt keine technische Prüfung, keine Zulassungsberatung und keine Werkstatt.</span>
                  </li>
                </ul>
              </div>

              <div className="surface assistant-card">
                <span className="eyebrow eyebrow--plain">Beispielfragen</span>
                <div className="assistant-suggestions">
                  {SUGGESTIONS.map((suggestion) => (
                    <button key={suggestion} type="button" className="assistant-suggestion" onClick={() => useSuggestion(suggestion)}>
                      <span>{suggestion}</span>
                      <Send size={13} aria-hidden="true" />
                    </button>
                  ))}
                </div>
                <p className="field__hint">Ein Klick übernimmt die Frage ins Eingabefeld. Senden musst du selbst.</p>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
}
