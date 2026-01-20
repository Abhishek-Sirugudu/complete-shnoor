import React, { useState, useEffect, useRef } from 'react';
// FIX: Now points to the frontend config folder
import api from '../../config/axios';
import ChatList from '../../components/chat/ChatList';
import ChatWindow from '../../components/chat/ChatWindow';
// FIX: Points to auth folder in src root
import { auth } from '../../auth/firebase';
// FIX: Points to context folder in src root
import { useSocket } from '../../context/SocketContext';
import { ENDPOINTS } from '../../config/api';
import '../../styles/Chat.css';

const InstructorChat = () => {
    const [chats, setChats] = useState([]);
    const [activeChat, setActiveChat] = useState(null);
    const currentUser = auth.currentUser;
    const { socket, unreadCounts, markChatRead } = useSocket();

    const activeChatRef = useRef(null);

    useEffect(() => {
        activeChatRef.current = activeChat;
    }, [activeChat]);

    // 1. Fetch Chats on Mount
    useEffect(() => {
        if (!currentUser) return;

        const fetchChats = async () => {
            try {
                // Use secure 'api' instance
                const res = await api.get(ENDPOINTS.CHATS, {
                    params: { firebase_uid: currentUser.uid }
                });

                const formattedChats = res.data.map(c => ({
                    id: c.chat_id,
                    recipientName: c.recipient_name,
                    recipientId: c.recipient_uid,
                    participants: [currentUser.uid, c.recipient_uid],
                    lastMessage: c.last_message || 'View conversation',
                    updatedAt: c.created_at,
                    messages: [],
                    unreadCount: unreadCounts[c.chat_id] || c.unread_count || 0
                }));
                setChats(formattedChats);
            } catch (err) {
                console.error("Error fetching chats:", err);
            }
        };

        fetchChats();
    }, [currentUser, unreadCounts]);

    // 2. Socket Listeners
    useEffect(() => {
        if (!socket) return;

        const handleReceiveMessage = (newMsg) => {
            const currentActive = activeChatRef.current;

            if (currentActive && newMsg.chat_id === currentActive.id) {
                setActiveChat(prev => {
                    const existsIndex = prev.messages.findIndex(m =>
                        m.id === newMsg.message_id || (m.isOptimistic && m.text === newMsg.text)
                    );

                    if (existsIndex !== -1) {
                        const updatedMessages = [...prev.messages];
                        updatedMessages[existsIndex] = {
                            id: newMsg.message_id,
                            text: newMsg.text,
                            senderId: newMsg.sender_uid,
                            timestamp: newMsg.created_at,
                            isOptimistic: false
                        };
                        return { ...prev, messages: updatedMessages };
                    }

                    return {
                        ...prev,
                        messages: [...prev.messages, {
                            id: newMsg.message_id,
                            text: newMsg.text,
                            senderId: newMsg.sender_uid,
                            timestamp: newMsg.created_at
                        }]
                    };
                });

                api.put(ENDPOINTS.MARK_READ, {
                    chat_id: newMsg.chat_id,
                    user_firebase_uid: currentUser.uid
                }).catch(console.error);

                if (markChatRead) markChatRead(newMsg.chat_id);
            }
        };

        socket.on('receive_message', handleReceiveMessage);
        return () => {
            socket.off('receive_message', handleReceiveMessage);
        };
    }, [socket, currentUser, markChatRead]);

    // 3. Handle Chat Selection
    const handleSelectChat = async (chat) => {
        try {
            if (socket) socket.emit('join_chat', chat.id);

            await api.put(ENDPOINTS.MARK_READ, {
                chat_id: chat.id,
                user_firebase_uid: currentUser.uid
            });

            if (markChatRead) markChatRead(chat.id);

            const res = await api.get(`${ENDPOINTS.MESSAGES}/${chat.id}`);

            const messages = res.data.map(m => ({
                id: m.message_id,
                text: m.text,
                senderId: m.sender_uid,
                timestamp: m.created_at
            }));

            setActiveChat({ ...chat, messages });
        } catch (err) {
            console.error("Error loading messages:", err);
        }
    };

    // 4. Send Message
    const handleSendMessage = (text, attachmentUrl = null, attachmentType = null) => {
        if (!activeChat || (!text.trim() && !attachmentUrl)) return;

        const optimisticMsg = {
            id: 'temp_' + Date.now(),
            text: text,
            senderId: currentUser.uid,
            timestamp: new Date().toISOString(),
            attachmentUrl,
            attachmentType,
            isOptimistic: true
        };

        setActiveChat(prev => ({
            ...prev,
            messages: [...prev.messages, optimisticMsg]
        }));

        if (socket) {
            socket.emit('send_message', {
                chat_id: activeChat.id,
                text: text,
                sender_firebase_uid: currentUser.uid,
                receiver_firebase_uid: activeChat.recipientId,
                attachment_url: attachmentUrl,
                attachment_type: attachmentType
            });
        }
    };

    return (
        <div className="instructor-chat-page">
            <h2 className="mb-4">Student Messages</h2>
            <div className={`chat-container ${activeChat ? 'view-chat' : 'view-list'}`}>
                <ChatList
                    chats={chats}
                    activeChat={activeChat}
                    onSelectChat={handleSelectChat}
                    currentUser={currentUser}
                />
                <ChatWindow
                    activeChat={activeChat}
                    currentUser={currentUser}
                    onSendMessage={handleSendMessage}
                    onBack={() => setActiveChat(null)}
                />
            </div>
        </div>
    );
};

export default InstructorChat;