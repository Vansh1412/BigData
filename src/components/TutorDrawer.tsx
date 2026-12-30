import React, { useEffect, useState } from 'react';
import { Bot, Send, X } from 'lucide-react';
import { askTutor, checkTutorHealth } from '../services/tutor';

interface TutorDrawerProps {
  open: boolean;
  onClose: () => void;
  contextLabel: string;
}

interface ChatMsg {
  role: 'user' | 'assistant';
  text: string;
  source?: string;
}

const SUGGESTIONS = [
  'Explain HDFS in simpler language.',
  'What is the difference between NameNode and DataNode?',
  'Compare Hive partitioning and bucketing.',
  'Explain Cassandra partition key vs clustering column.',
  'Ask me five practical viva questions.',
];

export const TutorDrawer: React.FC<TutorDrawerProps> = ({ open, onClose, contextLabel }) => {
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: 'assistant',
      text: 'Welcome to the INT312 Big Data Fundamentals Study Assistant. Ask about any syllabus topic, command, Java MapReduce class, HiveQL query, HBase filter, Cassandra CQL schema, or PYQ. Responses identify whether content is Official Syllabus or Supplementary PYQ-only.',
      source: 'system',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [serverLive, setServerLive] = useState<boolean | null>(null);

  useEffect(() => {
    if (open) {
      checkTutorHealth().then((r) => setServerLive(r.available));
    }
  }, [open]);

  const sendPrompt = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || loading) return;
    setMessages((prev) => [...prev, { role: 'user', text: trimmed }]);
    setInput('');
    setLoading(true);
    const resp = await askTutor(trimmed, contextLabel);
    setMessages((prev) => [
      ...prev,
      { role: 'assistant', text: resp.text, source: resp.source },
    ]);
    setLoading(false);
  };

  if (!open) return null;

  return (
    <>
      <div
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(20, 28, 24, 0.35)',
          zIndex: 102,
        }}
        onClick={onClose}
      />
      <aside className="drawer-panel" aria-label="AI Big Data Study Assistant">
        <div
          style={{
            padding: '0.9rem 1.05rem',
            borderBottom: '1px solid var(--border)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            background: 'var(--bg-elevated)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Bot size={18} color="var(--accent-strong)" />
            <div>
              <div style={{ fontWeight: 700, fontSize: 14.5 }}>Big Data Study Assistant</div>
              <div style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>
                {serverLive ? 'Gemini server connected' : 'Offline syllabus-guided mode'} &middot; {contextLabel}
              </div>
            </div>
          </div>
          <button type="button" className="btn btn-icon btn-sm" onClick={onClose} aria-label="Close tutor">
            <X size={16} />
          </button>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {messages.map((m, i) => (
            <div
              key={i}
              style={{
                alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                maxWidth: '90%',
                background: m.role === 'user' ? 'var(--soft-highlight)' : 'var(--bg-secondary)',
                border: '1px solid var(--border)',
                borderRadius: 10,
                padding: '0.68rem 0.85rem',
                fontSize: 13.5,
                lineHeight: 1.58,
                whiteSpace: 'pre-wrap',
              }}
            >
              {m.source && m.source !== 'system' && (
                <div style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--accent-strong)', marginBottom: 4 }}>
                  {m.source === 'gemini' ? 'GEMINI API RESPONSE' : 'SYLLABUS REFERENCE (OFFLINE MODE)'}
                </div>
              )}
              {m.text}
            </div>
          ))}
          {loading && (
            <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>Thinking...</div>
          )}
        </div>

        <div style={{ padding: '0.6rem 0.9rem', borderTop: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: '0.55rem' }}>
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                className="chip"
                style={{ fontSize: 11.2, padding: '0.2rem 0.55rem' }}
                onClick={() => sendPrompt(s)}
              >
                {s}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendPrompt(input);
            }}
            style={{ display: 'flex', gap: '0.45rem' }}
          >
            <input
              className="input"
              placeholder="Ask about HDFS, MapReduce, Hive, HBase, Cassandra..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button type="submit" className="btn btn-primary" disabled={loading || !input.trim()}>
              <Send size={15} />
            </button>
          </form>
        </div>
      </aside>
    </>
  );
};
