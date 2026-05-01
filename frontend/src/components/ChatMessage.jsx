import React from 'react';
import { FaUser, FaRobot } from 'react-icons/fa';

function ChatMessage({ message }) {
    const isUser = message.role === 'user';

    return (
        <div style={{
            ...styles.container,
            justifyContent: isUser ? 'flex-end' : 'flex-start'
        }}>
            {!isUser && (
                <div style={styles.avatarBot}>
                    <FaRobot />
                </div>
            )}
            <div style={{
                ...styles.bubble,
                backgroundColor: isUser ? '#f59e0b' : '#1e293b',
                color: isUser ? '#000' : '#e2e8f0',
                borderBottomRightRadius: isUser ? '4px' : '18px',
                borderBottomLeftRadius: isUser ? '18px' : '4px'
            }}>
                <p style={styles.text}>{message.content}</p>
                <span style={{
                    ...styles.time,
                    color: isUser ? 'rgba(0,0,0,0.5)' : 'rgba(255,255,255,0.4)'
                }}>
                    {message.time}
                </span>
            </div>
            {isUser && (
                <div style={styles.avatarUser}>
                    <FaUser />
                </div>
            )}
        </div>
    );
}

const styles = {
    container: {
        display: 'flex',
        alignItems: 'flex-start',
        gap: '10px',
        marginBottom: '16px',
        padding: '0 20px'
    },
    avatarBot: {
        width: '36px',
        height: '36px',
        borderRadius: '50%',
        backgroundColor: '#3b82f6',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'white',
        fontSize: '16px',
        flexShrink: 0
    },
    avatarUser: {
        width: '36px',
        height: '36px',
        borderRadius: '50%',
        backgroundColor: '#f59e0b',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'white',
        fontSize: '16px',
        flexShrink: 0
    },
    bubble: {
        maxWidth: '70%',
        padding: '12px 16px',
        borderRadius: '18px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.2)'
    },
    text: {
        margin: 0,
        lineHeight: '1.6',
        fontSize: '14px',
        whiteSpace: 'pre-wrap'
    },
    time: {
        fontSize: '11px',
        marginTop: '4px',
        display: 'block',
        textAlign: 'right'
    }
};

export default ChatMessage;