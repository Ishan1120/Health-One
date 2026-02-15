import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    MessageCircle,
    X,
    Send,
    Bot,
    User,
    Sparkles,
    Shield,
    ChevronDown,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { generateResponse } from '../../utils/chatEngine';

const quickPrompts = [
    'How much coverage left?',
    'Explain my claim risk',
    'What does my prescription mean?',
    'I have symptoms',
    'Should I upgrade my plan?',
    'What can you do?',
];

function formatTime() {
    return new Date().toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
    });
}

function ConfidenceBadge({ level }) {
    const colors = {
        High: 'bg-green-100 text-green-700',
        Medium: 'bg-yellow-100 text-yellow-700',
        Low: 'bg-gray-100 text-gray-500',
    };
    return (
        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ${colors[level] || colors.Low}`}>
            {level} Confidence
        </span>
    );
}

// Simple markdown-like renderer for bold and bullet points
function RenderMessage({ text }) {
    const lines = text.split('\n');
    return (
        <div className="space-y-1">
            {lines.map((line, i) => {
                if (line.trim() === '---') {
                    return <hr key={i} className="border-gray-200 my-2" />;
                }
                if (line.trim() === '') {
                    return <div key={i} className="h-1" />;
                }

                // Render bold **text** and *italic*
                let formatted = line;
                // Bold
                formatted = formatted.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
                // Italic standalone
                formatted = formatted.replace(/(?<!\*)\*([^*]+?)\*(?!\*)/g, '<em>$1</em>');

                // Bullet points
                if (line.trim().startsWith('- ')) {
                    return (
                        <div key={i} className="flex items-start gap-2 ml-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-400 mt-2 flex-shrink-0" />
                            <span className="text-sm" dangerouslySetInnerHTML={{ __html: formatted.trim().slice(2) }} />
                        </div>
                    );
                }

                // Numbered list
                const numMatch = line.trim().match(/^(\d+)\.\s/);
                if (numMatch) {
                    return (
                        <div key={i} className="flex items-start gap-2 ml-2">
                            <span className="w-5 h-5 rounded-full bg-blue-50 text-blue-600 text-xs flex items-center justify-center flex-shrink-0 mt-0.5 font-bold">
                                {numMatch[1]}
                            </span>
                            <span className="text-sm" dangerouslySetInnerHTML={{ __html: formatted.trim().replace(/^\d+\.\s/, '') }} />
                        </div>
                    );
                }

                // Indented sub-bullets
                if (line.trim().startsWith('  -') || line.trim().startsWith('   -')) {
                    return (
                        <div key={i} className="flex items-start gap-2 ml-6">
                            <span className="w-1 h-1 rounded-full bg-gray-400 mt-2 flex-shrink-0" />
                            <span className="text-xs text-gray-600" dangerouslySetInnerHTML={{ __html: formatted.trim().slice(2) }} />
                        </div>
                    );
                }

                return (
                    <p key={i} className="text-sm" dangerouslySetInnerHTML={{ __html: formatted }} />
                );
            })}
        </div>
    );
}

export default function Chatbot() {
    const { state, dispatch } = useApp();
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        {
            id: 'welcome',
            role: 'assistant',
            text: `Hello, ${state.user.name}. I am **Health+ AI**, your personal healthcare assistant.\n\nI can help you with coverage details, claim analysis, medical guidance, and more.\n\nHow can I assist you today?`,
            confidence: 'High',
            time: formatTime(),
            suggestions: quickPrompts.slice(0, 4),
        },
    ]);
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef(null);
    const inputRef = useRef(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isTyping]);

    useEffect(() => {
        if (isOpen) {
            setTimeout(() => inputRef.current?.focus(), 300);
        }
    }, [isOpen]);

    const handleSend = (text) => {
        const userMsg = text || input.trim();
        if (!userMsg) return;

        const userMessage = {
            id: `user_${Date.now()}`,
            role: 'user',
            text: userMsg,
            time: formatTime(),
        };

        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsTyping(true);

        // Simulate AI processing delay
        const delay = 800 + Math.random() * 1200;
        setTimeout(() => {
            const chatHistory = messages.slice(-10);
            const response = generateResponse(userMsg, state, chatHistory);

            const botMessage = {
                id: `bot_${Date.now()}`,
                role: 'assistant',
                text: response.text,
                confidence: response.confidence,
                time: formatTime(),
                suggestions: response.suggestions,
            };

            setIsTyping(false);
            setMessages(prev => [...prev, botMessage]);

            // Handle navigation actions
            if (response.action?.startsWith('navigate:')) {
                const section = response.action.split(':')[1];
                setTimeout(() => {
                    dispatch({ type: 'SET_SECTION', payload: section });
                }, 500);
            }
        }, delay);
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    return (
        <>
            {/* Floating Chat Button */}
            <AnimatePresence>
                {!isOpen && (
                    <motion.button
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0, opacity: 0 }}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setIsOpen(true)}
                        className="fixed bottom-6 right-6 z-50 w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center shadow-xl shadow-blue-300/40 hover:shadow-2xl hover:shadow-blue-400/50 transition-shadow"
                    >
                        <MessageCircle className="w-7 h-7" />
                        <span className="absolute -top-1 -right-1 w-5 h-5 bg-green-400 rounded-full border-2 border-white animate-pulse" />
                    </motion.button>
                )}
            </AnimatePresence>

            {/* Chat Panel */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                        className="fixed inset-0 sm:inset-auto sm:bottom-6 sm:right-6 z-50 w-full h-full sm:w-[420px] sm:h-[640px] flex flex-col sm:rounded-3xl overflow-hidden"
                        style={{
                            background: 'rgba(255, 255, 255, 0.85)',
                            backdropFilter: 'blur(24px)',
                            WebkitBackdropFilter: 'blur(24px)',
                            border: '1px solid rgba(255, 255, 255, 0.4)',
                            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.12), 0 0 0 1px rgba(255,255,255,0.2)',
                        }}
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100/80 bg-gradient-to-r from-blue-500/5 to-indigo-500/5">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-md">
                                    <Bot className="w-5 h-5 text-white" />
                                </div>
                                <div>
                                    <h3 className="text-sm font-bold text-gray-800 font-display flex items-center gap-1.5">
                                        Health+ AI
                                        <Sparkles className="w-3.5 h-3.5 text-yellow-500" />
                                    </h3>
                                    <p className="text-[11px] text-green-600 font-medium flex items-center gap-1">
                                        <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                                        Online
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="w-8 h-8 rounded-lg bg-gray-100/80 flex items-center justify-center hover:bg-gray-200/80 transition-colors"
                            >
                                <X className="w-4 h-4 text-gray-500" />
                            </button>
                        </div>

                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
                            {messages.map((msg) => (
                                <motion.div
                                    key={msg.id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.3 }}
                                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                                >
                                    <div className={`max-w-[90%] ${msg.role === 'user' ? 'order-1' : ''}`}>
                                        {/* Avatar + Name */}
                                        <div className={`flex items-center gap-1.5 mb-1 ${msg.role === 'user' ? 'justify-end' : ''}`}>
                                            {msg.role === 'assistant' && (
                                                <Bot className="w-3.5 h-3.5 text-blue-500" />
                                            )}
                                            <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">
                                                {msg.role === 'user' ? 'You' : 'Health+ AI'}
                                            </span>
                                            <span className="text-[10px] text-gray-300">{msg.time}</span>
                                        </div>

                                        {/* Bubble */}
                                        <div
                                            className={`rounded-2xl px-4 py-3 ${msg.role === 'user'
                                                ? 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-tr-md'
                                                : 'bg-white/80 border border-gray-100 text-gray-700 rounded-tl-md shadow-sm'
                                                }`}
                                        >
                                            {msg.role === 'user' ? (
                                                <p className="text-sm">{msg.text}</p>
                                            ) : (
                                                <RenderMessage text={msg.text} />
                                            )}
                                        </div>

                                        {/* Confidence + Suggestions */}
                                        {msg.role === 'assistant' && (
                                            <div className="mt-2 space-y-2">
                                                {msg.confidence && (
                                                    <ConfidenceBadge level={msg.confidence} />
                                                )}
                                                {msg.suggestions && msg.suggestions.length > 0 && (
                                                    <div className="flex flex-wrap gap-1.5">
                                                        {msg.suggestions.map((s, i) => (
                                                            <button
                                                                key={i}
                                                                onClick={() => handleSend(s)}
                                                                className="px-3 py-1.5 text-[11px] font-medium rounded-full border border-blue-100 text-blue-600 bg-blue-50/50 hover:bg-blue-100 hover:border-blue-200 transition-all"
                                                            >
                                                                {s}
                                                            </button>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </motion.div>
                            ))}

                            {/* Typing Indicator */}
                            {isTyping && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="flex items-center gap-2"
                                >
                                    <div className="bg-white/80 border border-gray-100 rounded-2xl rounded-tl-md px-4 py-3 shadow-sm">
                                        <div className="flex items-center gap-1.5">
                                            <div className="flex gap-1">
                                                <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                                <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                                <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                                            </div>
                                            <span className="text-xs text-gray-400 ml-2">Health+ AI is thinking...</span>
                                        </div>
                                    </div>
                                </motion.div>
                            )}

                            <div ref={messagesEndRef} />
                        </div>

                        {/* Disclaimer Footer */}
                        <div className="px-4 py-1.5 bg-gray-50/50 border-t border-gray-100/60">
                            <p className="text-[9px] text-gray-400 text-center flex items-center justify-center gap-1">
                                <Shield className="w-3 h-3" />
                                Not a substitute for professional medical advice
                            </p>
                        </div>

                        {/* Input Area */}
                        <div className="px-4 py-3 border-t border-gray-100/80 bg-white/40">
                            <div className="flex items-center gap-2">
                                <input
                                    ref={inputRef}
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    onKeyDown={handleKeyDown}
                                    placeholder="Ask Health+ AI anything..."
                                    className="flex-1 bg-gray-50/80 border border-gray-100 rounded-xl px-4 py-2.5 text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-100 transition-all"
                                />
                                <button
                                    onClick={() => handleSend()}
                                    disabled={!input.trim() || isTyping}
                                    className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${input.trim() && !isTyping
                                        ? 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow-md hover:shadow-lg'
                                        : 'bg-gray-100 text-gray-400'
                                        }`}
                                >
                                    <Send className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
