import React, { useState, useEffect } from 'react';
import { FaBox, FaTags, FaGlobe, FaSearch } from 'react-icons/fa';
import { getStats } from '../services/api';

function Stats() {
    const [stats, setStats] = useState(null);

    useEffect(() => {
        getStats()
            .then(r => setStats(r.data.data))
            .catch(e => console.error(e));
    }, []);

    if (!stats) return null;

    const items = [
        { label: 'Articles', value: stats.total_articles, icon: <FaBox />, color: '#3b82f6' },
        { label: 'Prix enregistrés', value: stats.total_prix, icon: <FaTags />, color: '#10b981' },
        { label: 'Pays couverts', value: stats.total_pays, icon: <FaGlobe />, color: '#f59e0b' },
        { label: 'Recherches', value: stats.total_recherches, icon: <FaSearch />, color: '#ef4444' }
    ];

    return (
        <div style={styles.container}>
            {items.map((item, i) => (
                <div key={i} style={styles.card}>
                    <div style={{
                        ...styles.iconBox,
                        backgroundColor: item.color + '20',
                        color: item.color
                    }}>
                        {item.icon}
                    </div>
                    <div>
                        <div style={styles.value}>{item.value}</div>
                        <div style={styles.label}>{item.label}</div>
                    </div>
                </div>
            ))}
        </div>
    );
}

const styles = {
    container: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '15px',
        marginBottom: '20px'
    },
    card: {
        display: 'flex',
        alignItems: 'center',
        gap: '15px',
        padding: '20px',
        backgroundColor: '#1e293b',
        borderRadius: '12px',
        border: '1px solid #334155'
    },
    iconBox: {
        width: '45px',
        height: '45px',
        borderRadius: '10px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '20px'
    },
    value: {
        fontSize: '24px',
        fontWeight: 'bold',
        color: 'white'
    },
    label: {
        fontSize: '13px',
        color: '#94a3b8'
    }
};

export default Stats;