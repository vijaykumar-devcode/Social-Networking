import React, { useState, useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { api } from '../utils/api';
import { setConversations, setActiveConversation, addMessage } from '../store/slices/messagesSlice';
import { Search, MoreVertical, Phone, Video, Send, Smile, Paperclip, Mail, ArrowLeft } from 'lucide-react';
import { Button, Card, Input, EmojiPicker } from '../components/ui';
import { format } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';

export default function Messages() {
    const dispatch = useDispatch();
    const { user: currentUser } = useSelector(state => state.auth);
    const { conversations, activeConversation } = useSelector(state => state.messages);
    const [loading, setLoading] = useState(true);
    const [messageText, setMessageText] = useState('');
    const [sending, setSending] = useState(false);
    const [showMobileChat, setShowMobileChat] = useState(false);
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);
    const emojiTriggerRef = useRef(null);
    const scrollRef = useRef(null);
    const [searchQuery, setSearchQuery] = useState('');

    const handleEmojiSelect = (emoji) => {
        setMessageText(prev => prev + emoji);
        setShowEmojiPicker(false);
    };

    const handleSelectConversation = (conv) => {
        dispatch(setActiveConversation(conv));
        setShowMobileChat(true);
    };

    useEffect(() => {
        const fetchConversations = async () => {
            try {
                const data = await api.getConversations();
                dispatch(setConversations(data));
                if (data.length > 0 && !activeConversation) {
                    dispatch(setActiveConversation(data[0]));
                }
            } catch (err) {
                console.error('Failed to load conversations:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchConversations();
    }, [currentUser?.id, dispatch]);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [activeConversation, sending]);

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!messageText.trim() || !activeConversation || sending) return;
        const convId = activeConversation._id || activeConversation.id;
        setSending(true);
        try {
            const data = await api.sendMessage(convId, messageText.trim());
            const msg = data.message;
            dispatch(addMessage({ conversationId: convId, message: msg }));
            setMessageText('');
        } catch (err) {
            console.error('Failed to send message:', err);
        } finally {
            setSending(false);
        }
    };

    // Helper: get the other participant (not current user)
    const getOtherParticipant = (conv) => {
        if (!conv?.participants) return null;
        return conv.participants.find(p => {
            const pid = p._id?.toString() || p.id;
            return pid !== currentUser?.id && pid !== currentUser?._id?.toString();
        });
    };

    const filteredConversations = conversations.filter(conv => {
        if (!searchQuery.trim()) return true;
        const q = searchQuery.toLowerCase();
        const other = getOtherParticipant(conv);
        return other?.name?.toLowerCase().includes(q)
            || other?.username?.toLowerCase().includes(q)
            || conv.lastMessage?.text?.toLowerCase().includes(q);
    });

    return (
        <div className="h-[calc(100vh-140px)] md:h-[calc(100vh-120px)] flex gap-6 overflow-hidden lg:pr-4 relative">
            {/* Conversations List */}
            <Card className={`${showMobileChat ? 'hidden md:flex' : 'flex'} w-full md:w-80 flex-col border-none shadow-2xl dark:bg-secondary-900/50 backdrop-blur-sm rounded-xl overflow-hidden`}>
                <div className="p-6 border-b border-secondary-100 dark:border-secondary-800">
                    <h2 className="text-2xl font-black mb-6 uppercase tracking-tighter italic">Messages</h2>
                    <div className="relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-secondary-400" size={18} />
                        <Input className="pl-12 rounded-xl bg-secondary-100 dark:bg-secondary-950 border-none h-11 text-sm font-bold" placeholder="Search chats..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
                    </div>
                </div>
                <div className="flex-1 overflow-y-auto custom-scrollbar">
                    {loading ? (
                        Array(4).fill(0).map((_, i) => (
                            <div key={i} className="p-5 flex gap-4 items-center animate-pulse">
                                <div className="w-14 h-14 rounded-xl bg-secondary-200 dark:bg-secondary-800 shrink-0" />
                                <div className="flex-1 space-y-2">
                                    <div className="h-3 bg-secondary-200 dark:bg-secondary-800 rounded w-3/4" />
                                    <div className="h-2 bg-secondary-100 dark:bg-secondary-900 rounded w-1/2" />
                                </div>
                            </div>
                        ))
                    ) : filteredConversations.map(conv => (
                        <ConversationItem
                            key={conv._id || conv.id}
                            conv={conv}
                            active={(activeConversation?._id || activeConversation?.id) === (conv._id || conv.id)}
                            onClick={() => handleSelectConversation(conv)}
                            currentUserId={currentUser?.id || currentUser?._id?.toString()}
                            getOtherParticipant={getOtherParticipant}
                        />
                    ))}
                </div>
            </Card>

            {/* Chat Window */}
            <Card className={`${!showMobileChat ? 'hidden md:flex' : 'flex'} flex-1 flex-col border-none shadow-2xl dark:bg-secondary-900/50 backdrop-blur-sm rounded-xl overflow-hidden relative`}>
                {activeConversation ? (
                    <>
                        <ChatHeader
                            conversation={activeConversation}
                            otherUser={getOtherParticipant(activeConversation)}
                            onBack={() => setShowMobileChat(false)}
                        />

                        <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 bg-secondary-50/20 dark:bg-secondary-950/20 custom-scrollbar">
                            <div className="flex justify-center mb-8">
                                <span className="px-4 py-1.5 bg-secondary-200 dark:bg-secondary-800 rounded-full text-[10px] font-black uppercase tracking-widest text-secondary-500">
                                    Today
                                </span>
                            </div>

                            {(activeConversation.messages || []).map((msg, i) => (
                                <ChatMessage
                                    key={msg._id || msg.id || i}
                                    message={msg}
                                    isMe={(msg.sender?._id || msg.sender?.id || msg.sender?.toString() || msg.senderId) === (currentUser?.id || currentUser?._id?.toString())}
                                />
                            ))}
                        </div>

                        <div className="p-6 border-t border-secondary-100 dark:border-secondary-800 bg-white/50 dark:bg-secondary-950/50">
                            <form
                                onSubmit={handleSendMessage}
                                className="flex items-center gap-4 bg-white dark:bg-secondary-900 rounded-xl border-2 border-secondary-100 dark:border-secondary-800 p-2 pr-2 px-5 shadow-inner"
                            >
                                <button type="button" className="text-secondary-400 hover:text-primary-500 transition-all hover:scale-110">
                                    <Paperclip size={20} />
                                </button>
                                <input
                                    type="text"
                                    className="flex-1 bg-transparent border-none focus:ring-0 text-sm py-3 font-bold placeholder:text-secondary-400"
                                    placeholder="Speak your mind..."
                                    value={messageText}
                                    onChange={(e) => setMessageText(e.target.value)}
                                />
                                <div className="flex items-center gap-2">
                                    <div className="relative">
                                        <button
                                            ref={emojiTriggerRef}
                                            type="button"
                                            onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                                            className={`p-2 rounded-xl transition-all group ${showEmojiPicker ? 'bg-orange-100 text-orange-600 dark:bg-orange-950/30' : 'text-secondary-400 hover:text-orange-500 hover:scale-110'}`}
                                        >
                                            <Smile size={20} className="group-hover:scale-110 transition-transform" />
                                        </button>
                                        <EmojiPicker
                                            isOpen={showEmojiPicker}
                                            triggerRef={emojiTriggerRef}
                                            onEmojiSelect={handleEmojiSelect}
                                            onClose={() => setShowEmojiPicker(false)}
                                        />
                                    </div>
                                    <Button
                                        type="submit"
                                        disabled={!messageText.trim() || sending}
                                        className="rounded-xl h-12 w-12 p-0 flex items-center justify-center shadow-lg shadow-primary-500/30 hover:shadow-xl hover:shadow-primary-500/40"
                                    >
                                        <Send size={20} className="-rotate-12" />
                                    </Button>
                                </div>
                            </form>
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-center p-12">
                        <motion.div
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="w-24 h-24 bg-primary-500/10 text-primary-500 rounded-xl flex items-center justify-center mb-8 rotate-12"
                        >
                            <Mail size={48} />
                        </motion.div>
                        <h3 className="text-2xl font-black uppercase italic tracking-tighter mb-2">Private Frequency</h3>
                        <p className="text-secondary-500 max-w-xs font-bold text-sm">Select a contact from the register to initiate an encrypted communication channel.</p>
                        <Button variant="outline" className="mt-8 rounded-2xl border-2 border-primary-500/20 font-black italic">NEW SIGNAL</Button>
                    </div>
                )}
            </Card>
        </div>
    );
}

function ConversationItem({ conv, active, onClick, getOtherParticipant }) {
    const otherUser = getOtherParticipant(conv);
    return (
        <div
            onClick={onClick}
            className={`p-5 flex gap-4 cursor-pointer transition-all border-r-4 relative group
                ${active ? 'bg-primary-500/10 border-primary-600' : 'hover:bg-secondary-50 dark:hover:bg-secondary-900 border-transparent'}
            `}
        >
            <div className="relative shrink-0">
                <img
                    src={otherUser?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${otherUser?.name}`}
                    className="w-14 h-14 rounded-xl object-cover ring-2 ring-primary-500/10 group-hover:ring-primary-500/30 transition-all"
                    alt=""
                />
                {active && <div className="absolute -top-1 -right-1 w-4 h-4 bg-primary-600 rounded-full border-2 border-white dark:border-secondary-900" />}
            </div>
            <div className="flex-1 min-w-0">
                <div className="flex justify-between items-center mb-1">
                    <p className="font-black text-sm uppercase tracking-tight truncate">{otherUser?.name}</p>
                    <span className="text-[10px] text-muted font-black uppercase tracking-widest">
                        {conv.lastMessage?.createdAt ? format(new Date(conv.lastMessage.createdAt), 'HH:mm') : ''}
                    </span>
                </div>
                <p className={`text-xs truncate font-bold ${active ? 'text-primary-600 dark:text-primary-400' : 'text-secondary-500'}`}>
                    {conv.lastMessage?.text || 'Commence signal...'}
                </p>
            </div>
        </div>
    );
}

function ChatHeader({ conversation, otherUser, onBack }) {
    return (
        <div className="p-4 md:p-5 border-b border-secondary-100 dark:border-secondary-800 flex items-center justify-between bg-white/50 dark:bg-secondary-950/80 backdrop-blur-xl sticky top-0 z-20">
            <div className="flex items-center gap-3 md:gap-4">
                <button
                    onClick={onBack}
                    className="md:hidden p-2 -ml-2 text-secondary-600 dark:text-secondary-400 hover:bg-secondary-100 dark:hover:bg-secondary-800 rounded-lg transition-all"
                >
                    <ArrowLeft size={24} />
                </button>
                <div className="relative">
                    <img
                        src={otherUser?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${otherUser?.name}`}
                        className="w-12 h-12 rounded-xl object-cover ring-2 ring-primary-500/20"
                        alt=""
                    />
                    <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white dark:border-secondary-950"></div>
                </div>
                <div>
                    <p className="font-black text-base uppercase tracking-tight italic leading-none">{otherUser?.name}</p>
                    <span className="text-[10px] text-green-500 font-black uppercase tracking-widest">Signal Active</span>
                </div>
            </div>
            <div className="flex items-center gap-2">
                <button className="p-2.5 text-secondary-500 hover:bg-secondary-100 dark:hover:bg-secondary-800 rounded-xl transition-all"><Phone size={20} /></button>
                <button className="p-2.5 text-secondary-500 hover:bg-secondary-100 dark:hover:bg-secondary-800 rounded-xl transition-all"><Video size={20} /></button>
                <div className="w-px h-8 bg-secondary-100 dark:border-secondary-800 mx-2"></div>
                <button className="p-2.5 text-secondary-500 hover:bg-secondary-100 dark:hover:bg-secondary-800 rounded-xl transition-all"><MoreVertical size={20} /></button>
            </div>
        </div>
    );
}

function ChatMessage({ message, isMe }) {
    return (
        <motion.div
            initial={{ opacity: 0, x: isMe ? 20 : -20 }}
            animate={{ opacity: 1, x: 0 }}
            className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
        >
            <div className={`max-w-[75%] group`}>
                <div className={`p-4 rounded-xl text-sm font-bold shadow-xl tracking-tight leading-relaxed
                    ${isMe
                        ? 'bg-primary-600 text-white rounded-tr-none shadow-primary-500/20'
                        : 'bg-white dark:bg-secondary-800 text-secondary-900 dark:text-white rounded-tl-none border-2 border-secondary-100 dark:border-secondary-700/50'
                    }
                `}>
                    {message.text}
                </div>
                <p className={`text-[9px] mt-2 text-secondary-400 font-black uppercase tracking-widest px-2 ${isMe ? 'text-right' : 'text-left'}`}>
                    {message.createdAt ? format(new Date(message.createdAt), 'HH:mm') : ''} • {isMe ? 'Delivered' : 'Received'}
                </p>
            </div>
        </motion.div>
    );
}
