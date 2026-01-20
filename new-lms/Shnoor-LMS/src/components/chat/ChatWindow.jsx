import React, { useState, useEffect, useRef } from 'react';
import { FaPaperPlane, FaArrowLeft, FaSmile, FaPaperclip, FaFile, FaImage } from 'react-icons/fa';
import EmojiPicker from 'emoji-picker-react';
import { storage } from '../../auth/firebase';
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import '../../styles/Chat.css';

// Simple beep sound data URI
const NOTIFICATION_SOUND = "data:audio/wav;base64,UklGRl9vT19XQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YU"; // Very short placeholder to avoid errors, replaced by real sound logic if needed. 
// Ideally use a real mp3/wav url. Let's use a public one or assume user provided.
// For now, I will use a standard Audio object with a placeholder or relative path if user has one.
// Going with a silence placeholder for now to prevent crash, user needs to add 'notification.mp3' to public.

const ChatWindow = ({ activeChat, currentUser, onSendMessage, onBack }) => {
    const [newMessage, setNewMessage] = useState('');
    const [showEmoji, setShowEmoji] = useState(false);
    const [uploading, setUploading] = useState(false);
    const messagesEndRef = useRef(null);
    const fileInputRef = useRef(null);
    const audioRef = useRef(new Audio('/sounds/notification.mp3')); // Expects file in public/sounds

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
        // Play sound if last message is NOT from me
        if (activeChat?.messages?.length > 0) {
            const lastMsg = activeChat.messages[activeChat.messages.length - 1];
            if (lastMsg.senderId !== currentUser.uid && !lastMsg.isOptimistic) {
                // Try play sound
                audioRef.current.play().catch(e => console.log("Audio play failed (interaction needed)", e));
            }
        }
    }, [activeChat?.messages]);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!newMessage.trim()) return;

        onSendMessage(newMessage);
        setNewMessage('');
        setShowEmoji(false);
    };

    const onEmojiClick = (emojiObject) => {
        setNewMessage(prev => prev + emojiObject.emoji);
    };

    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setUploading(true);
        try {
            const storageRef = ref(storage, `chat_uploads/${Date.now()}_${file.name}`);
            await uploadBytes(storageRef, file);
            const url = await getDownloadURL(storageRef);

            // Determine type
            const type = file.type.startsWith('image/') ? 'image' :
                file.type.startsWith('video/') ? 'video' : 'file';

            onSendMessage('', url, type); // Send just attachment
        } catch (err) {
            console.error("Upload failed", err);
            alert("Failed to upload file.");
        } finally {
            setUploading(false);
        }
    };

    if (!activeChat) {
        return (
            <div className="chat-main no-chat-selected">
                <div style={{ background: '#e0f2fe', padding: '30px', borderRadius: '50%', marginBottom: '20px', color: '#0284c7' }}>
                    <FaPaperPlane size={40} />
                </div>
                <h3>Your Messages</h3>
                <p>Select a conversation from the left to start chatting.</p>
            </div>
        );
    }

    const recipientName = activeChat.recipientName || 'Chat';

    return (
        <div className="chat-main">
            <div className="chat-header">
                <div style={{ display: 'flex', alignItems: 'center' }}>
                    <button className="mobile-back-btn" onClick={onBack}>
                        <FaArrowLeft />
                    </button>
                    <div className="contact-info">
                        <h3 className="contact-name">{recipientName}</h3>
                        <span style={{ fontSize: '0.8rem', color: '#10b981', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <div style={{ width: '8px', height: '8px', background: '#10b981', borderRadius: '50%' }}></div> Online
                        </span>
                    </div>
                </div>
            </div>

            <div className="chat-messages" onClick={() => setShowEmoji(false)}>
                {activeChat.messages.length === 0 && (
                    <div style={{ textAlign: 'center', color: '#9ca3af', marginTop: '50px' }}>
                        This is the start of your conversation with {recipientName}.
                    </div>
                )}

                {activeChat.messages.map((msg, index) => {
                    const isMe = msg.senderId === currentUser.uid;
                    return (
                        <div
                            key={msg.id || index}
                            className={`message ${isMe ? 'sent' : 'received'}`}
                            style={{ opacity: msg.isOptimistic ? 0.7 : 1 }}
                        >
                            <div className="message-bubble" style={{ background: msg.attachmentUrl ? 'transparent' : undefined, padding: msg.attachmentUrl ? 0 : undefined }}>
                                {msg.attachmentUrl ? (
                                    <div className="attachment-preview">
                                        {msg.attachmentType === 'image' ? (
                                            <img src={msg.attachmentUrl} alt="attachment" style={{ maxWidth: '200px', borderRadius: '8px' }} />
                                        ) : msg.attachmentType === 'video' ? (
                                            <video src={msg.attachmentUrl} controls style={{ maxWidth: '200px', borderRadius: '8px' }} />
                                        ) : (
                                            <a href={msg.attachmentUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 p-2 bg-gray-100 rounded text-blue-600">
                                                <FaFile /> Download File
                                            </a>
                                        )}
                                    </div>
                                ) : (
                                    msg.text
                                )}
                            </div>
                            <div className="message-time">
                                {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </div>
                        </div>
                    );
                })}
                <div ref={messagesEndRef} />
            </div>

            <div className="chat-input-area">
                <div style={{ position: 'relative' }}>
                    {showEmoji && (
                        <div style={{ position: 'absolute', bottom: '50px', left: '0' }}>
                            <EmojiPicker onEmojiClick={onEmojiClick} />
                        </div>
                    )}
                </div>

                <form className="chat-input-form" onSubmit={handleSubmit}>
                    <button type="button" className="icon-btn" onClick={() => setShowEmoji(!showEmoji)}>
                        <FaSmile size={20} color="#6b7280" />
                    </button>

                    <button type="button" className="icon-btn" onClick={() => fileInputRef.current.click()} disabled={uploading}>
                        {uploading ? <div className="spinner-small">...</div> : <FaPaperclip size={20} color="#6b7280" />}
                    </button>
                    <input
                        type="file"
                        ref={fileInputRef}
                        style={{ display: 'none' }}
                        onChange={handleFileUpload}
                        accept="image/*,video/*,.pdf,.doc,.docx"
                    />

                    <input
                        type="text"
                        placeholder="Type a message..."
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        autoFocus
                    />
                    <button type="submit" className="send-btn" disabled={!newMessage.trim()}>
                        <FaPaperPlane />
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ChatWindow;