import React, { useState, useEffect } from 'react';
import { FaHistory, FaSearch, FaCalendar } from 'react-icons/fa';
import { getHistorique } from '../services/api';

function HistoriquePage() {
    const [historique, setHistorique] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getHistorique()
            .then(r => setHistorique(r.data.data))
            .catch(e => console.error(e))
            .finally(() => setLoading(false));
    }, []);

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <FaHistory style={styles.headerIcon} />
                <h1 style={styles.title}>Historique des recherches</h1>
            </div>

            {loading ? (
                <p style={styles.info}>Chargement...</p>
            ) : historique.length === 0 ? (
                <p style={styles.info}>Aucune recherche pour le moment.</p>
            ) : (
                <div style={styles.list}>
                    {historique.map((item, i) => (
                        <div key={i} style={styles.card}>
                            <div style={styles.cardHeader}>
                                <FaSearch style={{ color: '#f59e0b' }} />
                                <strong style={styles.question}>
                                    {item.question_utilisateur}
                                </strong>
                            </div>
                            <div style={styles.meta}>
                                {item.article_detecte && (
                                    <span style={styles.tag}>
                                        📦 {item.article_detecte}
                                    </span>
                                )}
                                {item.pays_detecte && (
                                    <span style={styles.tag}>
                                        🌍 {item.pays_detecte}
                                    </span>
                                )}
                            </div>
                            <p style={styles.reponse}>{item.reponse_ia}</p>
                            <div style={styles.date}>
                                <FaCalendar style={{ fontSize: '12px' }} />
                                {new Date(item.created_at).toLocaleString('fr-FR')}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

const styles = {
    container: {
        padding: '30px',
        backgroundColor: '#0f172a',
        minHeight: 'calc(100vh - 70px)',
        color: 'white'
    },
    header: {
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        marginBottom: '25px'
    },
    headerIcon: {
        fontSize: '28px',
        color: '#f59e0b'
    },
    title: {
        fontSize: '24px',
        margin: 0
    },
    info: {
        color: '#94a3b8',
        textAlign: 'center',
        padding: '40px'
    },
    list: {
        display: 'flex',
        flexDirection: 'column',
        gap: '15px'
    },
    card: {
        backgroundColor: '#1e293b',
        borderRadius: '12px',
        padding: '20px',
        border: '1px solid #334155'
    },
    cardHeader: {
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        marginBottom: '10px'
    },
    question: {
        color: '#e2e8f0',
        fontSize: '16px'
    },
    meta: {
        display: 'flex',
        gap: '10px',
        marginBottom: '12px'
    },
    tag: {
        padding: '4px 10px',
        backgroundColor: '#334155',
        borderRadius: '15px',
        fontSize: '12px',
        color: '#94a3b8'
    },
    reponse: {
        color: '#94a3b8',
        fontSize: '14px',
        lineHeight: '1.6',
        whiteSpace: 'pre-wrap',
        maxHeight: '150px',
        overflow: 'hidden'
    },
    date: {
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        marginTop: '10px',
        color: '#64748b',
        fontSize: '12px'
    }
};

export default HistoriquePage;