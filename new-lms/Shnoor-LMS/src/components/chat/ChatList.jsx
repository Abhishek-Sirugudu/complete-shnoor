import React from 'react';
import '../../styles/Chat.css';

const ChatList = ({ chats, activeChat, onSelectChat, currentUser }) => {
    const formatTime = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    return (
        <div className="chat-sidebar">
            <div className="chat-search">
                <input type="text" placeholder="Search messages..." />
            </div>
            <div className="chat-contacts-list">
                {chats.length === 0 ? (
                    <div style={{ padding: '20px', textAlign: 'center', color: '#9ca3af' }}>
                        No conversations yet.
                    </div>
                ) : (
                    chats.map((chat) => {
                        const otherParticipant = chat.participants.find(p => p !== currentUser.uid);
                        const displayName = chat.recipientName || otherParticipant || 'User';
                        const isActive = activeChat?.id === chat.id;

                        return (
                            <div
                                key={chat.id}
                                className={`chat-contact-item ${isActive ? 'active' : ''}`}
                                onClick={() => onSelectChat(chat)}
                            >
                                <img
                                    src={`https://ui-avatars.com/api/?name=${displayName}&background=0D8ABC&color=fff`}
                                    alt={displayName}
                                    className="contact-avatar"
                                />
                                <div className="contact-info">
                                    <div className="contact-name">{displayName}</div>
                                    <div className="last-message" style={{ fontWeight: chat.unreadCount > 0 ? 'bold' : 'normal', color: chat.unreadCount > 0 ? '#1f2937' : '#6b7280' }}>
                                        {chat.lastMessage || 'Start a conversation'}
                                    </div>
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '5px' }}>
                                    <div className="message-time" style={{ fontSize: '0.7rem' }}>
                                        {formatTime(chat.updatedAt)}
                                    </div>
                                    {chat.unreadCount > 0 && (
                                        <div className="unread-badge">{chat.unreadCount}</div>
                                    )}
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
};

export default ChatList;