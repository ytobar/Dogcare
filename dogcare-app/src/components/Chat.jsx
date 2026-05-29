// dogcare-app/src/COMPONENTES/Chat.jsx
import React, { useState, useEffect, useRef } from 'react';
import io from 'socket.io-client';
import api from '../utils/api';

const Chat = ({ userId, otherUserId, otherName, otherRole, onClose }) => {
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [socket, setSocket] = useState(null);
    const [connected, setConnected] = useState(false);
    const [typing, setTyping] = useState(false);
    const [otherTyping, setOtherTyping] = useState(false);
    const messagesEndRef = useRef(null);
    const typingTimeoutRef = useRef(null);
    const user = api.getCurrentUser();

    useEffect(() => {
        const newSocket = io('http://localhost:3001', {
            withCredentials: true
        });

        newSocket.on('connect', () => {
            console.log('✅ Conectado al chat');
            setConnected(true);

            // Registrar usuario para notificaciones
            newSocket.emit('register-user', userId);

            newSocket.emit('join-chat', {
                userId: userId,
                cuidadorId: otherUserId
            });
        });

        newSocket.on('chat-history', (history) => {
            setMessages(history);
            scrollToBottom();
        });

        newSocket.on('new-message', (message) => {
            console.log('📨 Nuevo mensaje recibido:', message);
            setMessages(prev => [...prev, message]);
            scrollToBottom();

            // Reproducir sonido de notificación (opcional)
            // const audio = new Audio('/notification.mp3');
            // audio.play();

            // Marcar como leído
            if (message.fromUserId !== userId) {
                newSocket.emit('mark-read', {
                    userId: userId,
                    otherUserId: otherUserId
                });

                // Mostrar notificación en el título de la pestaña
                const originalTitle = document.title;
                document.title = `💬 Nuevo mensaje de ${message.fromName || otherName}`;
                setTimeout(() => {
                    document.title = originalTitle;
                }, 3000);
            }
        });

        newSocket.on('messages-read', (data) => {
            if (data.userId === userId) {
                setMessages(prev => prev.map(msg =>
                    msg.fromUserId === otherUserId ? { ...msg, leido: true } : msg
                ));
            }
        });

        // Evento de escritura
        newSocket.on('typing', (data) => {
            if (data.userId === otherUserId) {
                setOtherTyping(data.typing);
            }
        });

        setSocket(newSocket);

        return () => {
            if (typingTimeoutRef.current) {
                clearTimeout(typingTimeoutRef.current);
            }
            newSocket.disconnect();
        };
    }, [userId, otherUserId]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const sendMessage = () => {
        if (!newMessage.trim() || !socket) return;

        socket.emit('send-message', {
            fromUserId: userId,
            toUserId: otherUserId,
            message: newMessage,
            fromName: user?.name,
            fromRole: user?.role
        });

        setNewMessage('');

        // Dejar de escribir
        if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
        }
        socket.emit('typing', {
            userId: userId,
            otherUserId: otherUserId,
            typing: false
        });
    };

    const handleTyping = () => {
        if (!socket) return;

        if (!typing) {
            setTyping(true);
            socket.emit('typing', {
                userId: userId,
                otherUserId: otherUserId,
                typing: true
            });
        }

        if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
        }

        typingTimeoutRef.current = setTimeout(() => {
            setTyping(false);
            socket.emit('typing', {
                userId: userId,
                otherUserId: otherUserId,
                typing: false
            });
        }, 1000);
    };

    const formatTime = (timestamp) => {
        if (!timestamp) return '';
        const date = new Date(timestamp);
        return date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
    };

    const formatDate = (timestamp) => {
        if (!timestamp) return '';
        const date = new Date(timestamp);
        const today = new Date();
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);

        if (date.toDateString() === today.toDateString()) {
            return `Hoy ${formatTime(timestamp)}`;
        } else if (date.toDateString() === yesterday.toDateString()) {
            return `Ayer ${formatTime(timestamp)}`;
        } else {
            return date.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit' }) + ' ' + formatTime(timestamp);
        }
    };

    return (
        <div style={{
            display: 'flex',
            flexDirection: 'column',
            height: '550px',
            width: '420px',
            background: 'white',
            borderRadius: '20px',
            overflow: 'hidden',
            boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
            position: 'fixed',
            bottom: '20px',
            right: '20px',
            zIndex: 1000
        }}>
            {/* Header */}
            <div style={{
                padding: '16px 20px',
                background: 'linear-gradient(135deg, #EC5B13, #FF8A42)',
                color: 'white',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                cursor: 'pointer'
            }}>
                <div>
                    <h3 style={{ margin: 0, fontSize: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        💬 Chat con {otherName}
                        {connected ? (
                            <span style={{
                                width: '8px',
                                height: '8px',
                                background: '#4CAF50',
                                borderRadius: '50%',
                                display: 'inline-block',
                                boxShadow: '0 0 4px #4CAF50'
                            }} />
                        ) : (
                            <span style={{
                                width: '8px',
                                height: '8px',
                                background: '#999',
                                borderRadius: '50%',
                                display: 'inline-block'
                            }} />
                        )}
                    </h3>
                    <p style={{ margin: '4px 0 0', fontSize: '11px', opacity: 0.8 }}>{otherRole}</p>
                </div>
                <button onClick={onClose} style={{
                    background: 'rgba(255,255,255,0.2)',
                    border: 'none',
                    color: 'white',
                    fontSize: '18px',
                    cursor: 'pointer',
                    width: '30px',
                    height: '30px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                }}>✕</button>
            </div>

            {/* Messages */}
            <div style={{
                flex: 1,
                overflowY: 'auto',
                padding: '16px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                background: '#FAFAFA'
            }}>
                {messages.length === 0 ? (
                    <div style={{
                        textAlign: 'center',
                        color: '#999',
                        padding: '60px 20px',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '12px'
                    }}>
                        <span style={{ fontSize: '48px' }}>💬</span>
                        <p style={{ margin: 0 }}>No hay mensajes aún.</p>
                        <p style={{ fontSize: '12px', margin: 0 }}>¡Envía un saludo a {otherName}!</p>
                    </div>
                ) : (
                    messages.map((msg, idx) => {
                        const isOwn = msg.fromUserId === userId;
                        return (
                            <div
                                key={idx}
                                style={{
                                    display: 'flex',
                                    justifyContent: isOwn ? 'flex-end' : 'flex-start',
                                    animation: 'fadeIn 0.3s ease'
                                }}
                            >
                                <div style={{
                                    maxWidth: '75%',
                                    padding: '10px 14px',
                                    borderRadius: '18px',
                                    background: isOwn ? '#EC5B13' : 'white',
                                    color: isOwn ? 'white' : '#333',
                                    boxShadow: '0 1px 2px rgba(0,0,0,0.1)'
                                }}>
                                    <p style={{ margin: 0, fontSize: '13px', wordBreak: 'break-word' }}>
                                        {msg.message}
                                    </p>
                                    <div style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'flex-end',
                                        gap: '4px',
                                        marginTop: '4px'
                                    }}>
                                        <span style={{
                                            fontSize: '9px',
                                            opacity: 0.7
                                        }}>
                                            {formatDate(msg.timestamp)}
                                        </span>
                                        {isOwn && msg.leido && (
                                            <span style={{ fontSize: '10px' }}>✓✓</span>
                                        )}
                                        {isOwn && !msg.leido && (
                                            <span style={{ fontSize: '10px', opacity: 0.5 }}>✓</span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}
                {otherTyping && (
                    <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                        <div style={{
                            padding: '10px 16px',
                            borderRadius: '18px',
                            background: 'white',
                            color: '#666',
                            fontSize: '12px',
                            boxShadow: '0 1px 2px rgba(0,0,0,0.1)'
                        }}>
                            {otherName} está escribiendo...
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div style={{
                padding: '16px',
                borderTop: '1px solid #E0E0E0',
                display: 'flex',
                gap: '8px',
                background: 'white'
            }}>
                <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => {
                        setNewMessage(e.target.value);
                        handleTyping();
                    }}
                    onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                    placeholder="Escribe un mensaje..."
                    disabled={!connected}
                    style={{
                        flex: 1,
                        padding: '12px 16px',
                        borderRadius: '24px',
                        border: '1px solid #E0E0E0',
                        outline: 'none',
                        fontSize: '14px',
                        backgroundColor: '#F5F5F5'
                    }}
                />
                <button
                    onClick={sendMessage}
                    disabled={!connected || !newMessage.trim()}
                    style={{
                        padding: '12px 24px',
                        borderRadius: '24px',
                        border: 'none',
                        background: newMessage.trim() && connected ? '#EC5B13' : '#ccc',
                        color: 'white',
                        cursor: newMessage.trim() && connected ? 'pointer' : 'not-allowed',
                        fontWeight: '500',
                        transition: 'all 0.2s'
                    }}
                >
                    Enviar
                </button>
            </div>

            <style>{`
                @keyframes fadeIn {
                    from {
                        opacity: 0;
                        transform: translateY(10px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
            `}</style>
        </div>
    );
};

export default Chat;