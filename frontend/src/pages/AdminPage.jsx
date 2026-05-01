import React, { useState, useEffect } from 'react';
import { FaCog, FaTrash } from 'react-icons/fa';
import Stats from '../components/Stats';
import { getArticles, getPrix, deletePrix } from '../services/api';

function AdminPage() {
    const [articles, setArticles] = useState([]);
    const [prix, setPrix] = useState([]);
    const [activeTab, setActiveTab] = useState('stats');

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [articlesRes, prixRes] = await Promise.all([
                getArticles(),
                getPrix()
            ]);
            setArticles(articlesRes.data.data);
            setPrix(prixRes.data.data);
        } catch (error) {
            console.error('Erreur:', error);
        }
    };

    const handleDeletePrix = async (id) => {
        if (window.confirm('Supprimer ce prix ?')) {
            try {
                await deletePrix(id);
                loadData();
            } catch (error) {
                console.error('Erreur:', error);
            }
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <FaCog style={styles.headerIcon} />
                <h1 style={styles.title}>Administration</h1>
            </div>

            <Stats />

            {/* Onglets */}
            <div style={styles.tabs}>
                {['stats', 'articles', 'prix'].map(tab => (
                    <button
                        key={tab}
                        style={{
                            ...styles.tab,
                            ...(activeTab === tab ? styles.tabActive : {})
                        }}
                        onClick={() => setActiveTab(tab)}
                    >
                        {tab === 'stats' && 'Statistiques'}
                        {tab === 'articles' && `Articles (${articles.length})`}
                        {tab === 'prix' && `Prix (${prix.length})`}
                    </button>
                ))}
            </div>

            {/* Table Articles */}
            {activeTab === 'articles' && (
                <div style={styles.tableContainer}>
                    <table style={styles.table}>
                        <thead>
                            <tr>
                                {['ID', 'Nom', 'Catégorie', 'Marque', 'Référence', 'Unité'].map(h => (
                                    <th key={h} style={styles.th}>{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {articles.map(a => (
                                <tr key={a.id} style={styles.tr}>
                                    <td style={styles.td}>{a.id}</td>
                                    <td style={styles.td}>{a.nom}</td>
                                    <td style={styles.td}>{a.categorie}</td>
                                    <td style={styles.td}>{a.marque || '-'}</td>
                                    <td style={styles.td}>{a.reference}</td>
                                    <td style={styles.td}>{a.unite}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Table Prix */}
            {activeTab === 'prix' && (
                <div style={styles.tableContainer}>
                    <table style={styles.table}>
                        <thead>
                            <tr>
                                {['Article', 'Marque', 'Pays', 'Min', 'Max', 'Devise', 'Fiabilité', 'Action'].map(h => (
                                    <th key={h} style={styles.th}>{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {prix.map(p => (
                                <tr key={p.id} style={styles.tr}>
                                    <td style={styles.td}>{p.article}</td>
                                    <td style={styles.td}>{p.marque || '-'}</td>
                                    <td style={styles.td}>{p.pays}</td>
                                    <td style={styles.td}>{p.prix_min}</td>
                                    <td style={styles.td}>{p.prix_max}</td>
                                    <td style={styles.td}>{p.devise}</td>
                                    <td style={styles.td}>
                                        <span style={{
                                            ...styles.badge,
                                            backgroundColor:
                                                p.fiabilite === 'haute' ? '#10b981' :
                                                p.fiabilite === 'moyenne' ? '#f59e0b' : '#ef4444'
                                        }}>
                                            {p.fiabilite}
                                        </span>
                                    </td>
                                    <td style={styles.td}>
                                        <button
                                            style={styles.deleteBtn}
                                            onClick={() => handleDeletePrix(p.id)}
                                        >
                                            <FaTrash />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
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
    headerIcon: { fontSize: '28px', color: '#f59e0b' },
    title: { fontSize: '24px', margin: 0 },
    tabs: {
        display: 'flex',
        gap: '5px',
        marginBottom: '20px',
        borderBottom: '1px solid #334155',
        paddingBottom: '10px'
    },
    tab: {
        padding: '10px 20px',
        backgroundColor: 'transparent',
        color: '#94a3b8',
        border: 'none',
        borderRadius: '8px',
        cursor: 'pointer',
        fontSize: '14px'
    },
    tabActive: {
        backgroundColor: '#f59e0b',
        color: '#000',
        fontWeight: 'bold'
    },
    tableContainer: {
        overflowX: 'auto',
        borderRadius: '12px',
        border: '1px solid #334155'
    },
    table: { width: '100%', borderCollapse: 'collapse' },
    th: {
        textAlign: 'left',
        padding: '12px 15px',
        backgroundColor: '#1e293b',
        color: '#94a3b8',
        fontSize: '13px',
        fontWeight: '600',
        borderBottom: '1px solid #334155'
    },
    tr: { borderBottom: '1px solid #1e293b' },
    td: { padding: '12px 15px', fontSize: '14px', color: '#e2e8f0' },
    badge: {
        padding: '3px 10px',
        borderRadius: '12px',
        fontSize: '11px',
        color: 'white',
        fontWeight: 'bold'
    },
    deleteBtn: {
        padding: '6px 10px',
        backgroundColor: '#ef4444',
        color: 'white',
        border: 'none',
        borderRadius: '6px',
        cursor: 'pointer'
    }
};

export default AdminPage;