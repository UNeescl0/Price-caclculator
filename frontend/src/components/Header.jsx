import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
    FaBolt, FaComments, FaCog,
    FaHistory, FaShoppingCart, FaThLarge
} from 'react-icons/fa';

function Header() {
    const location = useLocation();
    const isActive = (path) => location.pathname === path;

    const links = [
        { path: '/',           label: 'Chat',        icon: <FaComments /> },
        { path: '/catalogue',  label: 'Catalogue',   icon: <FaThLarge /> },
        { path: '/commercial', label: 'Commercial',  icon: <FaShoppingCart /> },
        { path: '/historique', label: 'Historique',  icon: <FaHistory /> },
        { path: '/admin',      label: 'Admin',       icon: <FaCog /> }
    ];

    return (
        <header style={styles.header}>
            <div style={styles.logo}>
                <FaBolt style={styles.logoIcon} />
                <span style={styles.logoText}>SmartPrice Energy</span>
            </div>
            <nav style={styles.nav}>
                {links.map(link => (
                    <Link
                        key={link.path}
                        to={link.path}
                        style={{
                            ...styles.navLink,
                            ...(isActive(link.path) ? styles.navLinkActive : {})
                        }}
                    >
                        {link.icon} {link.label}
                    </Link>
                ))}
            </nav>
        </header>
    );
}

const styles = {
    header: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '15px 30px',
        backgroundColor: '#1a1a2e',
        color: 'white',
        boxShadow: '0 2px 10px rgba(0,0,0,0.3)'
    },
    logo: {
        display: 'flex',
        alignItems: 'center',
        gap: '10px'
    },
    logoIcon: {
        fontSize: '28px',
        color: '#f59e0b'
    },
    logoText: {
        fontSize: '22px',
        fontWeight: 'bold',
        background: 'linear-gradient(90deg, #f59e0b, #ef4444)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent'
    },
    nav: {
        display: 'flex',
        gap: '8px'
    },
    navLink: {
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        padding: '8px 14px',
        color: '#94a3b8',
        textDecoration: 'none',
        borderRadius: '8px',
        fontSize: '13px',
        fontWeight: '500'
    },
    navLinkActive: {
        backgroundColor: '#f59e0b',
        color: 'white'
    }
};

export default Header;