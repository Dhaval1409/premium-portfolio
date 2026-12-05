'use client';

import React, { useEffect, useState } from 'react';
import { useFirebaseAuth } from '@/src/components/auth/FirebaseAuthProvider';
import {
  BlogChatMessage,
  ChatSentiment,
  subscribeToBlogChat,
  postBlogChatMessage,
  deleteBlogChatMessage,
} from '@/src/lib/firestoreData';

const SENTIMENTS: ChatSentiment[] = [
  'General',
  'Must Watch',
  'Worth a Watch',
  'Mixed',
  'Skip',
];

function sentimentTone(sentiment: ChatSentiment): string {
  switch (sentiment) {
    case 'Must Watch':
      return 'text-emerald-600 dark:text-emerald-400';
    case 'Worth a Watch':
      return 'text-sky-600 dark:text-sky-400';
    case 'Mixed':
      return 'text-amber-600 dark:text-amber-400';
    case 'Skip':
      return 'text-red-600 dark:text-red-400';
    default:
      return 'text-zinc-500 dark:text-zinc-400';
  }
}

export default function BlogDiscussionChat({
  blogSlug,
  blogTitle,
}: {
  blogSlug: string;
  blogTitle: string;
}) {
  const { user, isAdmin, authError, signInWithGoogle, clearAuthError } =
    useFirebaseAuth();
  const [messages, setMessages] = useState<BlogChatMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [sentiment, setSentiment] = useState<ChatSentiment>('General');
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = subscribeToBlogChat(
      blogSlug,
      (list) => {
        setMessages(list);
        setLoading(false);
      },
      (errMsg) => {
        setError(errMsg);
        setLoading(false);
      }
    );
    return unsubscribe;
  }, [blogSlug]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const trimmed = text.trim();
    if (!trimmed) return;

    setSending(true);
    setError(null);
    try {
      await postBlogChatMessage({
        blogSlug,
        blogTitle,
        sentiment,
        text: trimmed,
        user,
        isAdmin,
      });
      setText('');
      setSentiment('General');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to post your message.');
    } finally {
      setSending(false);
    }
  };

  const handleDelete = async (chatId: string) => {
    setError(null);
    try {
      await deleteBlogChatMessage(chatId);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Could not delete message.');
    }
  };

  const handleSignIn = async () => {
    setSigningIn(true);
    setError(null);
    clearAuthError();
    try {
      await signInWithGoogle();
    } finally {
      setSigningIn(false);
    }
  };

  const formatTime = (iso: string) => {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '';
    return date.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <section className="space-y-6 pt-10 border-t border-zinc-200 dark:border-zinc-800">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div className="space-y-1">
          <div className="text-xs uppercase tracking-[0.2em] text-[#DC2626] font-semibold">
            Live Reader Discussion
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-zinc-950 dark:text-white">
            Audience Chat &amp; Thoughts
          </h2>
        </div>
        <div className="text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
          {messages.length} {messages.length === 1 ? 'thought' : 'thoughts'} shared
        </div>
      </div>

      {(error || authError) && (
        <div className="border border-red-500/40 bg-red-50 dark:bg-red-950/30 px-4 py-3 text-xs text-red-700 dark:text-red-200">
          {error || authError}
        </div>
      )}

      {/* Composer */}
      <div className="bg-zinc-50 dark:bg-[#141416] border border-zinc-200 dark:border-white/10 p-5 sm:p-6">
        {!user ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-sm font-semibold text-zinc-900 dark:text-white">
                What did you think of this story?
              </div>
              <p className="text-xs text-zinc-600 dark:text-zinc-400">
                Sign in with Google to share your review, react with a verdict, and chat live with other readers.
              </p>
            </div>
            <button
              type="button"
              onClick={handleSignIn}
              disabled={signingIn}
              className="px-5 py-2.5 bg-[#DC2626] hover:bg-red-700 disabled:opacity-50 text-white text-xs uppercase tracking-[0.16em] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {signingIn ? 'Opening Sign In…' : 'Sign In to Chat'}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-zinc-600 dark:text-zinc-400">
                Posting as{' '}
                <span className="font-semibold text-zinc-950 dark:text-white">
                  {user.displayName || user.email?.split('@')[0] || 'Reader'}
                </span>
                {isAdmin && (
                  <span className="ml-2 text-[11px] uppercase tracking-[0.14em] text-[#DC2626] font-semibold">
                    · Editor
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {SENTIMENTS.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setSentiment(option)}
                    className={`px-2.5 py-1 text-[11px] uppercase tracking-[0.12em] border transition-colors cursor-pointer ${
                      sentiment === option
                        ? 'border-[#DC2626] bg-[#DC2626] text-white font-semibold'
                        : 'border-zinc-300 dark:border-white/15 text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white'
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>

            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={1000}
              rows={3}
              required
              placeholder="Share your honest reaction, favorite scene, or debate with other readers..."
              className="w-full bg-white dark:bg-[#0A0A0A] border border-zinc-300 dark:border-white/15 px-4 py-3 text-sm text-zinc-950 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-600 focus:outline-none focus:border-[#DC2626]"
            />

            <div className="flex items-center justify-between gap-4">
              <span className="text-[11px] text-zinc-500 tabular-nums">
                {text.length} / 1000
              </span>
              <button
                type="submit"
                disabled={sending || !text.trim()}
                className="px-5 py-2.5 bg-[#DC2626] hover:bg-red-700 disabled:opacity-50 text-white text-xs uppercase tracking-[0.16em] font-semibold transition-colors cursor-pointer"
              >
                {sending ? 'Sending…' : 'Post Thought'}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Live Messages Feed */}
      <div className="space-y-3">
        {loading ? (
          <div className="py-8 text-center text-xs uppercase tracking-[0.18em] text-zinc-500">
            Connecting to live discussion…
          </div>
        ) : messages.length === 0 ? (
          <div className="border border-dashed border-zinc-300 dark:border-white/15 py-10 px-6 text-center text-sm text-zinc-500 dark:text-zinc-400">
            No reader thoughts yet. Be the first to start the conversation on this story.
          </div>
        ) : (
          messages.map((msg) => {
            const canDelete = Boolean(user && (user.uid === msg.authorUid || isAdmin));
            return (
              <div
                key={msg.id}
                className="bg-white dark:bg-[#141416] border border-zinc-200 dark:border-white/10 p-4 sm:p-5 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-zinc-950 dark:text-white">
                      {msg.authorName}
                    </span>
                    {msg.authorRole === 'editor' && (
                      <span className="text-[10px] uppercase tracking-[0.16em] text-[#DC2626] font-semibold">
                        Editor
                      </span>
                    )}
                    <span className="text-zinc-400">·</span>
                    <span className={`font-semibold uppercase tracking-[0.12em] text-[11px] ${sentimentTone(msg.sentiment)}`}>
                      {msg.sentiment}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-zinc-500">
                    <span className="tabular-nums text-[11px]">
                      {formatTime(msg.createdAt)}
                    </span>
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => handleDelete(msg.id)}
                        className="text-[11px] uppercase tracking-wider text-red-500 hover:text-red-400 cursor-pointer"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>

                <p className="text-sm text-zinc-700 dark:text-zinc-200 leading-relaxed whitespace-pre-wrap break-words">
                  {msg.text}
                </p>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
