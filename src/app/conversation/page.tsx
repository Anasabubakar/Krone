"use client";

import React, { useState, useEffect, useRef } from 'react';
import { InternalLayout } from '@/components/layout/InternalLayout';
import {
  getConversations,
  createConversation,
  getMessages,
  sendMessage,
} from '@/lib/api';
import type { Conversation, Message } from '@/lib/api';

export default function ConversationPage() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadConversations();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function loadConversations() {
    try {
      setLoading(true);
      setError(null);
      const data = await getConversations();
      setConversations(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load conversations');
    } finally {
      setLoading(false);
    }
  }

  async function selectConversation(id: string) {
    try {
      setSelectedId(id);
      setMessagesLoading(true);
      setError(null);
      const data = await getMessages(id);
      setMessages(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load messages');
    } finally {
      setMessagesLoading(false);
    }
  }

  async function handleNewConversation() {
    try {
      setError(null);
      const conv = await createConversation({ title: 'New conversation' });
      setConversations((prev) => [conv, ...prev]);
      setSelectedId(conv.id);
      setMessages([]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create conversation');
    }
  }

  async function handleSend() {
    if (!input.trim() || !selectedId || sending) return;
    const content = input.trim();
    setInput('');
    setSending(true);
    setError(null);

    const userMsg: Message = {
      id: `temp-${Date.now()}`,
      conversation_id: selectedId,
      role: 'user',
      content,
      metadata: '',
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);

    try {
      const assistantMsg = await sendMessage(selectedId, content);
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send message');
    } finally {
      setSending(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  if (loading) {
    return (
      <InternalLayout
        title="Conversation"
        description="Discuss your professional identity and direct your AI Chief of Staff."
      >
        <div className="flex items-center justify-center min-h-[calc(100vh-250px)]">
          <p className="font-body-lg text-body-lg text-on-surface-variant">Loading conversations...</p>
        </div>
      </InternalLayout>
    );
  }

  if (error && conversations.length === 0) {
    return (
      <InternalLayout
        title="Conversation"
        description="Discuss your professional identity and direct your AI Chief of Staff."
      >
        <div className="flex items-center justify-center min-h-[calc(100vh-250px)]">
          <p className="font-body-lg text-body-lg text-error">{error}</p>
        </div>
      </InternalLayout>
    );
  }

  return (
    <InternalLayout
      title="Conversation"
      description="Discuss your professional identity and direct your AI Chief of Staff."
    >
      <div className="flex flex-col md:flex-row gap-6 min-h-[calc(100vh-250px)]">
        {/* Sidebar */}
        <div className="w-full md:w-72 shrink-0 flex flex-col gap-4">
          <button
            onClick={handleNewConversation}
            className="w-full bg-primary text-on-primary font-label-bold text-label-bold py-3 rounded-full border-2 border-primary hover:bg-secondary transition-colors flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            New Conversation
          </button>
          <div className="flex flex-col gap-2 max-h-[60vh] overflow-y-auto">
            {conversations.map((conv) => (
              <button
                key={conv.id}
                onClick={() => selectConversation(conv.id)}
                className={`text-left p-4 rounded-xl border-2 border-primary transition-all ${
                  selectedId === conv.id
                    ? 'bg-primary text-on-primary shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]'
                    : 'bg-surface text-primary hover:bg-surface-container-high'
                }`}
              >
                <p className="font-label-bold text-label-bold truncate">{conv.title}</p>
                <p className={`font-label-sm text-label-sm mt-1 ${selectedId === conv.id ? 'text-on-primary/70' : 'text-on-surface-variant'}`}>
                  {new Date(conv.created_at).toLocaleDateString()}
                </p>
              </button>
            ))}
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col bg-surface rounded-2xl border-2 border-primary shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] overflow-hidden">
          {!selectedId ? (
            <div className="flex-1 flex items-center justify-center p-8">
              <div className="text-center">
                <span className="material-symbols-outlined text-[48px] text-outline-variant mb-4 block">forum</span>
                <p className="font-title-md text-title-md text-on-surface-variant">
                  {conversations.length === 0
                    ? 'Start a new conversation to begin'
                    : 'Select a conversation to continue'}
                </p>
              </div>
            </div>
          ) : (
            <>
              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {error && (
                  <p className="text-center font-body-md text-body-md text-error">{error}</p>
                )}
                {messagesLoading ? (
                  <div className="flex items-center justify-center h-full">
                    <p className="font-body-lg text-body-lg text-on-surface-variant">Loading messages...</p>
                  </div>
                ) : messages.length === 0 ? (
                  <div className="flex items-center justify-center h-full">
                    <p className="font-body-lg text-body-lg text-on-surface-variant">No messages yet. Send a message to begin.</p>
                  </div>
                ) : (
                  messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                    >
                      <div className="flex items-center gap-2 mb-1 px-2">
                        <span className="material-symbols-outlined text-[16px] text-outline-variant">
                          {msg.role === 'user' ? 'person' : 'smart_toy'}
                        </span>
                        <span className="font-label-sm text-label-sm text-outline-variant">
                          {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <div
                        className={`p-5 max-w-[85%] ${
                          msg.role === 'user'
                            ? 'bg-surface border-2 border-primary rounded-[2rem_2rem_2rem_0] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]'
                            : 'bg-primary text-on-primary rounded-[2rem_2rem_0_2rem] shadow-[4px_4px_0px_0px_rgba(200,198,197,0.5)]'
                        }`}
                      >
                        <p className={`font-body-lg text-body-lg ${msg.role === 'user' ? 'text-primary' : ''}`}>
                          {msg.content}
                        </p>
                      </div>
                    </div>
                  ))
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className="border-t-2 border-primary p-4 bg-surface/95 backdrop-blur-md">
                <div className="flex items-center gap-4 max-w-4xl mx-auto">
                  <div className="flex-1 relative">
                    <input
                      className="w-full bg-surface-container-high border-2 border-primary rounded-full py-4 pl-6 pr-14 font-body-lg text-body-lg text-primary focus:outline-none focus:ring-4 focus:ring-secondary/20 focus:border-secondary transition-all placeholder:text-outline-variant"
                      placeholder="Command Krone..."
                      type="text"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={handleKeyDown}
                      disabled={sending}
                    />
                    <button
                      onClick={handleSend}
                      disabled={sending || !input.trim()}
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-primary text-on-primary rounded-full flex items-center justify-center hover:bg-secondary transition-colors active:scale-90 disabled:opacity-50"
                    >
                      <span
                        className="material-symbols-outlined"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                      >
                        {sending ? 'hourglass_top' : 'arrow_upward'}
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </InternalLayout>
  );
}
