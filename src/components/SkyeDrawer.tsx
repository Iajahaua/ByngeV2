import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Loader2, RotateCcw, Send, X } from 'lucide-react';
import type { MediaItem, SkyeChatMessage } from '../types/media';
import { sendSkyeChat } from '../services/api';
import { formatYear } from '../utils/catalogLogic';
import { SkyeEmblem } from './ByngeLogo';
import { MediaArtwork } from './MediaArtwork';
import { RatingBadge } from './RatingBadge';

interface SkyeDrawerProps {
  open: boolean;
  onClose: () => void;
  contextMedia: MediaItem | null;
  initialPrompt: string | null;
  onClearInitialPrompt: () => void;
  watchlistTitles: string[];
  onSelectMedia: (item: MediaItem) => void;
}

const DEFAULT_STARTERS = [
  'Suggest a mind-bending thriller for tonight',
  'Kuch emotional aur gripping Hindi ya global series batao',
  'Hidden sci-fi gems with breathtaking visuals',
  'Pick something based on my watchlist',
];

function createWelcomeMessage(contextMedia: MediaItem | null): SkyeChatMessage {
  return {
    id: 'skye-welcome',
    role: 'skye',
    text: contextMedia
      ? `Hi, I’m Skye — your cinema companion on BYNGE. I see you’re exploring ${contextMedia.title}. Want my spoiler-free take, similar hidden gems, or a completely different mood tonight?`
      : 'Hi, I’m Skye — your personal Gemini cinema companion on BYNGE. Tell me your mood, a film you loved, or ask in English or Hinglish, and I’ll curate the perfect watch for you.',
    followUpPrompts: contextMedia
      ? [
          `Movies with a similar vibe to ${contextMedia.title}`,
          `Is ${contextMedia.title} worth watching tonight?`,
          'Suggest something completely different',
        ]
      : DEFAULT_STARTERS.slice(0, 3),
    timestamp: Date.now(),
  };
}

export const SkyeDrawer: React.FC<SkyeDrawerProps> = ({
  open,
  onClose,
  contextMedia,
  initialPrompt,
  onClearInitialPrompt,
  watchlistTitles,
  onSelectMedia,
}) => {
  const [messages, setMessages] = useState<SkyeChatMessage[]>(() => [
    createWelcomeMessage(contextMedia),
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const lastInitialPromptRef = useRef<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => inputRef.current?.focus(), 140);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  useEffect(() => {
    listRef.current?.scrollTo({
      top: listRef.current.scrollHeight,
      behavior: 'smooth',
    });
  }, [messages, sending]);

  const sendMessage = async (text: string, isRetry = false) => {
    const trimmed = text.trim();
    if (!trimmed || sending) return;

    const nextHistory = isRetry
      ? messages
      : [
          ...messages,
          {
            id: `user-${Date.now()}`,
            role: 'user' as const,
            text: trimmed,
            timestamp: Date.now(),
          },
        ];

    if (!isRetry) {
      setMessages(nextHistory);
      setInput('');
    }
    setError(null);
    setLastFailedPrompt(null);
    setSending(true);

    try {
      const response = await sendSkyeChat({
        message: trimmed,
        history: nextHistory
          .filter((m) => m.id !== 'skye-welcome')
          .slice(-8)
          .map((m) => ({ role: m.role, text: m.text })),
        contextTitle: contextMedia
          ? {
              title: contextMedia.title,
              year: formatYear(contextMedia.releaseDate),
              mediaType: contextMedia.mediaType,
              genres: contextMedia.genres,
            }
          : null,
        watchlistTitles,
      });

      const skyeMsg: SkyeChatMessage = {
        id: `skye-${Date.now()}`,
        role: 'skye',
        text: response.reply,
        recommendations: response.recommendations,
        followUpPrompts: response.followUpPrompts,
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, skyeMsg]);
    } catch (err) {
      setLastFailedPrompt(trimmed);
      setError(err instanceof Error ? err.message : 'Skye could not reply right now.');
    } finally {
      setSending(false);
    }
  };

  // Auto-send when opened with a contextual prompt (e.g. from Details Modal or Search)
  useEffect(() => {
    if (open && initialPrompt && initialPrompt !== lastInitialPromptRef.current) {
      lastInitialPromptRef.current = initialPrompt;
      sendMessage(initialPrompt);
      onClearInitialPrompt();
    }
    if (!initialPrompt) {
      lastInitialPromptRef.current = null;
    }
  }, [open, initialPrompt]);

  const handleReset = () => {
    setMessages([createWelcomeMessage(contextMedia)]);
    setError(null);
    setLastFailedPrompt(null);
    setInput('');
  };

  const drawer = (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Skye AI cinema concierge"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[68] bg-[#040609]/65 backdrop-blur-sm flex justify-end"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-[440px] h-full bg-[#0A0D13]/96 backdrop-blur-2xl border-l border-white/[0.12] shadow-[-24px_0_80px_rgba(0,0,0,0.88)] flex flex-col"
          >
            {/* Skye Header */}
            <div className="px-5 py-4 border-b border-white/[0.09] flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <SkyeEmblem size="md" alt="Skye AI emblem" />
                <div className="min-w-0">
                  <h2 className="font-display text-base font-semibold text-[#F1F3F6] leading-tight">
                    Skye
                  </h2>
                  <p className="text-xs text-[#9199A6] truncate">
                    Gemini Cinema Concierge
                    {contextMedia ? ` · Viewing ${contextMedia.title}` : ''}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={handleReset}
                  aria-label="Start new conversation with Skye"
                  title="New chat"
                  className="w-9 h-9 rounded-xl bg-white/[0.04] hover:bg-white/[0.1] border border-white/[0.09] flex items-center justify-center text-[#9199A6] hover:text-white transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close Skye AI"
                  className="w-9 h-9 rounded-xl bg-white/[0.04] hover:bg-white/[0.1] border border-white/[0.09] flex items-center justify-center text-[#C7CDD6] hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Messages Thread */}
            <div
              ref={listRef}
              className="flex-1 overflow-y-auto px-5 py-5 space-y-5 no-scrollbar"
            >
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.role === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  {msg.role === 'skye' && (
                    <span className="text-[11px] font-medium text-[#9199A6] mb-1.5 pl-1">
                      Skye
                    </span>
                  )}

                  <div
                    className={`max-w-[92%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-[#F1F3F6] text-[#07090D] font-medium rounded-br-md'
                        : 'bg-white/[0.05] border border-white/[0.1] text-[#E2E6ED] rounded-bl-md'
                    }`}
                  >
                    {msg.text}
                  </div>

                  {/* Clickable Live TMDB Recommendation Cards inside Skye's reply */}
                  {msg.recommendations && msg.recommendations.length > 0 && (
                    <div className="mt-3 w-full space-y-2.5">
                      {msg.recommendations.map((rec) => {
                        const item = rec.matchedItem;
                        return (
                          <div
                            key={`${msg.id}-${rec.title}-${rec.year}`}
                            className="rounded-xl bg-white/[0.035] border border-white/[0.1] p-2.5 flex items-center gap-3 hover:bg-white/[0.07] hover:border-white/[0.2] transition-all"
                          >
                            <div className="w-12 h-[72px] rounded-lg overflow-hidden bg-[#0D1118] border border-white/[0.08] shrink-0">
                              <MediaArtwork
                                src={item?.posterPath ?? null}
                                alt={`${rec.title} poster`}
                                title={rec.title}
                                aspect="poster"
                                className="w-full h-full"
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-2">
                                <h3 className="font-display text-sm font-semibold text-[#F1F3F6] truncate">
                                  {rec.title}
                                </h3>
                                {item && <RatingBadge rating={item.voteAverage} size="sm" />}
                              </div>
                              <p className="text-[11px] font-mono-num text-[#9199A6]">
                                {rec.year} · {rec.mediaType === 'tv' ? 'Series' : 'Film'}
                              </p>
                              <p className="text-xs text-[#C7CDD6]/90 leading-snug line-clamp-2 mt-1">
                                {rec.note}
                              </p>
                            </div>
                            {item && (
                              <button
                                type="button"
                                onClick={() => {
                                  onSelectMedia(item);
                                  onClose();
                                }}
                                aria-label={`Open ${rec.title} details`}
                                className="w-8 h-8 rounded-lg bg-white/[0.06] hover:bg-[#F1F3F6] text-[#E2E6ED] hover:text-[#07090D] border border-white/[0.12] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                              >
                                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Quick Follow-Up Suggestions */}
                  {msg.role === 'skye' &&
                    msg.followUpPrompts &&
                    msg.followUpPrompts.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {msg.followUpPrompts.map((prompt) => (
                          <button
                            key={prompt}
                            type="button"
                            disabled={sending}
                            onClick={() => sendMessage(prompt)}
                            className="text-left text-xs text-[#C7CDD6] hover:text-white bg-white/[0.03] hover:bg-white/[0.09] border border-white/[0.09] rounded-xl px-3 py-1.5 transition-colors cursor-pointer disabled:opacity-50"
                          >
                            {prompt}
                          </button>
                        ))}
                      </div>
                    )}
                </div>
              ))}

              {sending && (
                <div className="flex items-center gap-2.5 text-xs text-[#C7CDD6] pl-1">
                  <Loader2 className="w-4 h-4 animate-spin text-[#F1F3F6]" aria-hidden="true" />
                  <span>Skye is curating for you...</span>
                </div>
              )}

              {error && (
                <div className="rounded-xl p-3.5 bg-red-500/10 border border-red-400/25 text-xs text-red-200 flex items-center justify-between gap-3">
                  <span>{error}</span>
                  {lastFailedPrompt && (
                    <button
                      type="button"
                      onClick={() => sendMessage(lastFailedPrompt, true)}
                      disabled={sending}
                      className="shrink-0 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-[#F1F3F6] font-medium transition-colors cursor-pointer disabled:opacity-50"
                    >
                      Retry
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Input Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(input);
              }}
              className="p-4 border-t border-white/[0.09] bg-[#07090D]/80 shrink-0"
            >
              <div className="flex items-center gap-2 rounded-2xl bg-white/[0.05] border border-white/[0.12] focus-within:border-white/30 px-3.5 py-2 transition-colors">
                <label htmlFor="skye-chat-input" className="sr-only">
                  Ask Skye for movie or TV recommendations
                </label>
                <input
                  id="skye-chat-input"
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask Skye anything in English or Hinglish..."
                  disabled={sending}
                  className="flex-1 bg-transparent text-sm text-[#F1F3F6] placeholder-[#9199A6] focus:outline-none disabled:opacity-60"
                />
                <button
                  type="submit"
                  disabled={sending || !input.trim()}
                  aria-label="Send message to Skye"
                  className="w-9 h-9 rounded-xl bg-[#F1F3F6] hover:bg-white text-[#07090D] flex items-center justify-center shrink-0 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  if (typeof document === 'undefined') return drawer;
  return createPortal(drawer, document.body);
};
