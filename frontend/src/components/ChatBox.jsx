import React, { useState, useRef, useEffect } from 'react';
import { FaPaperPlane, FaSpinner, FaBolt } from 'react-icons/fa';
import ChatMessage from './ChatMessage';

// CSS pour le spinner
const styleSheet = document.createElement('style');
styleSheet.textContent = `
    @keyframes spin {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
    }
    .spinning { animation: spin 1s linear infinite; }
`;
document.head.appendChild(styleSheet);

function ChatBox() {
    const [messages, setMessages] = useState([
        {
            role: 'bot',
            content: `👋 Bienvenue sur SmartPrice Energy !

Je suis votre assistant intelligent spécialisé dans les prix des articles d'énergie et d'électricité.

Exemples de questions :
• "Quel est le prix d'un disjoncteur 32A Schneider au Maroc ?"
• "Combien coûte un panneau solaire 400W en France ?"
• "Prix câble 2.5mm² en Algérie"
• "Onduleur 5kW Huawei en Arabie Saoudite"

Posez votre question ! ⚡`,
            time: new Date().toLocaleTimeString('fr-FR', {
                hour: '2-digit',
                minute: '2-digit'
            })
        }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef(null);

    // Scroll automatique vers le bas
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!input.trim() || loading) return;

        const question = input.trim();
        const currentTime = new Date().toLocaleTimeString('fr-FR', {
            hour: '2-digit',
            minute: '2-digit'
        });

        // Ajouter le message utilisateur
        setMessages(prev => [...prev, {
            role: 'user',
            content: question,
            time: currentTime
        }]);

        setInput('');
        setLoading(true);

        // Ajouter un message bot vide
        setMessages(prev => [...prev, {
            role: 'bot',
            content: '',
            time: new Date().toLocaleTimeString('fr-FR', {
                hour: '2-digit',
                minute: '2-digit'
            })
        }]);

        try {
            // Appel stream au backend
            const response = await fetch(
                'http://localhost:5000/api/chat/stream',
                {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ question })
                }
            );

            const reader = response.body.getReader();
            const decoder = new TextDecoder();

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                const lines = decoder.decode(value).split('\n');

                for (const line of lines) {
                    if (line.startsWith('data: ')) {
                        try {
                            const data = JSON.parse(line.slice(6));

                            // Réponse mot par mot
                            if (data.type === 'content') {
                                setMessages(prev => {
                                    const newMessages = [...prev];
                                    const lastIndex = newMessages.length - 1;
                                    newMessages[lastIndex] = {
                                        ...newMessages[lastIndex],
                                        content: newMessages[lastIndex].content + data.content
                                    };
                                    return newMessages;
                                });
                            }

                            // Message de sauvegarde automatique
                            if (data.type === 'sauvegarde') {
                                setMessages(prev => {
                                    const newMessages = [...prev];
                                    const lastIndex = newMessages.length - 1;
                                    newMessages[lastIndex] = {
                                        ...newMessages[lastIndex],
                                        content: newMessages[lastIndex].content + '\n\n' + data.message
                                    };
                                    return newMessages;
                                });
                            }

                            // Erreur
                            if (data.type === 'error') {
                                setMessages(prev => {
                                    const newMessages = [...prev];
                                    const lastIndex = newMessages.length - 1;
                                    newMessages[lastIndex] = {
                                        ...newMessages[lastIndex],
                                        content: '❌ ' + data.message
                                    };
                                    return newMessages;
                                });
                            }

                            // Fin du stream
                            if (data.type === 'done') {
                                console.log('✅ Stream terminé');
                            }

                        } catch (e) {
                            // Ignorer les lignes non-JSON
                        }
                    }
                }
            }

        } catch (error) {
            setMessages(prev => {
                const newMessages = [...prev];
                const lastIndex = newMessages.length - 1;
                newMessages[lastIndex] = {
                    ...newMessages[lastIndex],
                    content: '❌ Erreur de connexion. Vérifiez que le backend est démarré.'
                };
                return newMessages;
            });
        }

        setLoading(false);
    };

    // Suggestions rapides
    const suggestions = [
        "Prix disjoncteur 32A Schneider au Maroc",
        "Panneau solaire 400W en France",
        "Câble 2.5mm² en Algérie",
        "Onduleur 5kW Huawei en Tunisie"
    ];

    return (
        <div style={styles.container}>
            {/* Zone des messages */}
            <div style={styles.messagesArea}>
                {messages.map((msg, index) => (
                    <ChatMessage key={index} message={msg} />
                ))}

                {/* Indicateur de chargement */}
                {loading && messages[messages.length - 1]?.content === '' && (
                    <div style={styles.loadingContainer}>
                        <div style={styles.loadingDots}>
                            <span style={styles.dot}></span>
                            <span style={styles.dot}></span>
                            <span style={styles.dot}></span>
                        </div>
                    </div>
                )}

                <div ref={messagesEndRef} />
            </div>

            {/* Suggestions */}
            {messages.length <= 1 && (
                <div style={styles.suggestionsContainer}>
                    <p style={styles.suggestionsTitle}>💡 Suggestions :</p>
                    <div style={styles.suggestions}>
                        {suggestions.map((s, i) => (
                            <button
                                key={i}
                                style={styles.suggestionBtn}
                                onClick={() => setInput(s)}
                            >
                                {s}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Zone de saisie */}
            <form onSubmit={handleSubmit} style={styles.inputArea}>
                <div style={styles.inputContainer}>
                    <FaBolt style={styles.inputIcon} />
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Posez votre question... (ex: prix LED 12W en Tunisie)"
                        style={styles.input}
                        disabled={loading}
                    />
                    <button
                        type="submit"
                        style={{
                            ...styles.sendBtn,
                            opacity: loading || !input.trim() ? 0.5 : 1,
                            cursor: loading || !input.trim() ? 'not-allowed' : 'pointer'
                        }}
                        disabled={loading || !input.trim()}
                    >
                        {loading
                            ? <FaSpinner className="spinning" />
                            : <FaPaperPlane />
                        }
                    </button>
                </div>
            </form>
        </div>
    );
}

const styles = {
    container: {
        display: 'flex',
        flexDirection: 'column',
        height: 'calc(100vh - 70px)',
        backgroundColor: '#0f172a'
    },
    messagesArea: {
        flex: 1,
        overflowY: 'auto',
        padding: '20px 0'
    },
    loadingContainer: {
        padding: '0 20px 16px 66px'
    },
    loadingDots: {
        display: 'flex',
        gap: '5px'
    },
    dot: {
        width: '8px',
        height: '8px',
        backgroundColor: '#94a3b8',
        borderRadius: '50%',
        display: 'inline-block'
    },
    suggestionsContainer: {
        padding: '10px 20px'
    },
    suggestionsTitle: {
        color: '#94a3b8',
        fontSize: '13px',
        marginBottom: '8px'
    },
    suggestions: {
        display: 'flex',
        flexWrap: 'wrap',
        gap: '8px'
    },
    suggestionBtn: {
        padding: '8px 14px',
        backgroundColor: '#1e293b',
        color: '#e2e8f0',
        border: '1px solid #334155',
        borderRadius: '20px',
        cursor: 'pointer',
        fontSize: '12px'
    },
    inputArea: {
        padding: '15px 20px',
        backgroundColor: '#1a1a2e',
        borderTop: '1px solid #334155'
    },
    inputContainer: {
        display: 'flex',
        alignItems: 'center',
        backgroundColor: '#0f172a',
        borderRadius: '25px',
        padding: '5px 5px 5px 15px',
        border: '1px solid #334155'
    },
    inputIcon: {
        color: '#f59e0b',
        fontSize: '18px',
        marginRight: '10px'
    },
    input: {
        flex: 1,
        border: 'none',
        outline: 'none',
        backgroundColor: 'transparent',
        color: 'white',
        fontSize: '14px',
        padding: '10px 0'
    },
    sendBtn: {
        width: '42px',
        height: '42px',
        borderRadius: '50%',
        border: 'none',
        backgroundColor: '#f59e0b',
        color: '#000',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '16px'
    }
};

export default ChatBox;