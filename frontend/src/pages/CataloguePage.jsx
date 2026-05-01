import React, { useState, useEffect } from 'react';
import { FaSearch, FaSpinner, FaTimes, FaShoppingCart } from 'react-icons/fa';

// Données des catégories avec icônes et couleurs
const CATEGORIES_DATA = [
    { nom: 'Disjoncteurs & Protection', icone: '⚡', couleur: '#f59e0b' },
    { nom: 'Câbles & Fils',             icone: '🔌', couleur: '#3b82f6' },
    { nom: 'Panneaux Solaires',          icone: '☀️', couleur: '#10b981' },
    { nom: 'Éclairage LED',              icone: '💡', couleur: '#8b5cf6' },
    { nom: 'Tableaux Électriques',       icone: '🗂️', couleur: '#ef4444' },
    { nom: 'Prises & Interrupteurs',     icone: '🔲', couleur: '#06b6d4' },
    { nom: 'Transformateurs',            icone: '⚙️', couleur: '#f97316' },
    { nom: 'Batteries & Stockage',       icone: '🔋', couleur: '#84cc16' },
    { nom: 'Moteurs Électriques',        icone: '🔧', couleur: '#ec4899' },
    { nom: 'Compteurs & Mesure',         icone: '📊', couleur: '#14b8a6' }
];

function CataloguePage() {
    const [categorieActive, setCategorieActive]   = useState(null);
    const [articles, setArticles]                 = useState([]);
    const [recherche, setRecherche]               = useState('');
    const [articleSelectionne, setArticleSelectionne] = useState(null);
    const [quantite, setQuantite]                 = useState(1);
    const [loading, setLoading]                   = useState(false);
    const [resultat, setResultat]                 = useState(null);
    const [loadingArticles, setLoadingArticles]   = useState(false);

    // Charger les articles d'une catégorie
    const chargerArticles = async (categorie) => {
        setLoadingArticles(true);
        setRecherche('');
        setResultat(null);
        setArticleSelectionne(null);

        try {
            const response = await fetch(
                `http://localhost:5000/api/categories/${encodeURIComponent(categorie.nom)}/articles`
            );
            const data = await response.json();
            if (data.success) setArticles(data.data);
        } catch (error) {
            console.error('Erreur chargement articles:', error);
        }

        setLoadingArticles(false);
    };

    const handleCategorieClick = (cat) => {
        if (categorieActive?.nom === cat.nom) {
            setCategorieActive(null);
            setArticles([]);
        } else {
            setCategorieActive(cat);
            chargerArticles(cat);
        }
    };

    // Filtrer les articles selon la recherche
    const articlesFiltres = articles.filter(a =>
        a.toLowerCase().includes(recherche.toLowerCase())
    );

    // Obtenir le prix depuis la Chine
    const obtenirPrix = async () => {
        if (!articleSelectionne) return;

        setLoading(true);
        setResultat(null);

        try {
            const response = await fetch(
                'http://localhost:5000/api/categories/prix',
                {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        article: articleSelectionne,
                        quantite: parseInt(quantite),
                        paysVente: 'Maroc'
                    })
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
                            if (data.type === 'prix') setResultat(data.data);
                            if (data.type === 'error') {
                                setResultat({ error: data.message });
                            }
                        } catch (e) { /* ignorer */ }
                    }
                }
            }
        } catch (error) {
            setResultat({ error: 'Erreur de connexion.' });
        }

        setLoading(false);
    };

    return (
        <div style={styles.container}>

            {/* Titre */}
            <div style={styles.header}>
                <h1 style={styles.title}>
                    🛒 Catalogue des Prix — Source Chine
                </h1>
                <p style={styles.subtitle}>
                    Prix de gros depuis la Chine · Conversion en MAD · Frais d'importation inclus
                </p>
            </div>

            {/* Catégories inclinées */}
            <div style={styles.categoriesWrapper}>
                {CATEGORIES_DATA.map((cat, index) => (
                    <button
                        key={index}
                        onClick={() => handleCategorieClick(cat)}
                        style={{
                            ...styles.categorieBtn,
                            backgroundColor: categorieActive?.nom === cat.nom
                                ? cat.couleur
                                : '#1e293b',
                            borderColor: cat.couleur,
                            transform: categorieActive?.nom === cat.nom
                                ? 'skewX(-8deg) scale(1.05)'
                                : 'skewX(-8deg)',
                            boxShadow: categorieActive?.nom === cat.nom
                                ? `0 8px 25px ${cat.couleur}60`
                                : '0 2px 8px rgba(0,0,0,0.3)'
                        }}
                    >
                        <span style={styles.categorieBtnInner}>
                            <span style={styles.categorieIcone}>{cat.icone}</span>
                            <span style={{
                                ...styles.categorieNom,
                                color: categorieActive?.nom === cat.nom
                                    ? 'white'
                                    : cat.couleur
                            }}>
                                {cat.nom}
                            </span>
                        </span>
                    </button>
                ))}
            </div>

            {/* Zone articles + résultats */}
            {categorieActive && (
                <div style={styles.mainContent}>

                    {/* Liste des articles */}
                    <div style={styles.articlesPanel}>
                        <div style={styles.articlesPanelHeader}>
                            <h2 style={{ ...styles.panelTitle, color: categorieActive.couleur }}>
                                {categorieActive.icone} {categorieActive.nom}
                            </h2>
                            <span style={styles.compteur}>
                                {articlesFiltres.length} articles
                            </span>
                        </div>

                        {/* Barre de recherche */}
                        <div style={styles.searchBar}>
                            <FaSearch style={styles.searchIcon} />
                            <input
                                type="text"
                                placeholder="Rechercher un article..."
                                value={recherche}
                                onChange={e => setRecherche(e.target.value)}
                                style={styles.searchInput}
                            />
                            {recherche && (
                                <FaTimes
                                    style={styles.clearIcon}
                                    onClick={() => setRecherche('')}
                                />
                            )}
                        </div>

                        {/* Liste */}
                        {loadingArticles ? (
                            <div style={styles.loading}>
                                <FaSpinner style={styles.spinner} /> Chargement...
                            </div>
                        ) : (
                            <div style={styles.articlesList}>
                                {articlesFiltres.map((article, i) => (
                                    <div
                                        key={i}
                                        onClick={() => {
                                            setArticleSelectionne(article);
                                            setResultat(null);
                                        }}
                                        style={{
                                            ...styles.articleItem,
                                            backgroundColor:
                                                articleSelectionne === article
                                                    ? categorieActive.couleur + '30'
                                                    : 'transparent',
                                            borderLeft:
                                                articleSelectionne === article
                                                    ? `3px solid ${categorieActive.couleur}`
                                                    : '3px solid transparent'
                                        }}
                                    >
                                        <span style={styles.articleNom}>{article}</span>
                                        {articleSelectionne === article && (
                                            <span style={{
                                                ...styles.selectedBadge,
                                                backgroundColor: categorieActive.couleur
                                            }}>
                                                ✓
                                            </span>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Panneau de prix */}
                    <div style={styles.prixPanel}>

                        {/* Article sélectionné */}
                        {articleSelectionne ? (
                            <>
                                <div style={styles.articleSelectionneCard}>
                                    <h3 style={styles.articleSelectionneNom}>
                                        📦 {articleSelectionne}
                                    </h3>

                                    {/* Quantité */}
                                    <div style={styles.quantiteRow}>
                                        <label style={styles.label}>Quantité :</label>
                                        <div style={styles.quantiteControls}>
                                            <button
                                                style={styles.qtyBtn}
                                                onClick={() => setQuantite(q => Math.max(1, q - 1))}
                                            >−</button>
                                            <input
                                                type="number"
                                                value={quantite}
                                                onChange={e => setQuantite(Math.max(1, parseInt(e.target.value) || 1))}
                                                style={styles.qtyInput}
                                                min="1"
                                            />
                                            <button
                                                style={styles.qtyBtn}
                                                onClick={() => setQuantite(q => q + 1)}
                                            >+</button>
                                        </div>
                                    </div>

                                    {/* Bouton obtenir prix */}
                                    <button
                                        onClick={obtenirPrix}
                                        disabled={loading}
                                        style={{
                                            ...styles.prixBtn,
                                            backgroundColor: categorieActive.couleur,
                                            opacity: loading ? 0.7 : 1,
                                            cursor: loading ? 'not-allowed' : 'pointer'
                                        }}
                                    >
                                        {loading ? (
                                            <>
                                                <FaSpinner style={styles.spinner} />
                                                Calcul en cours...
                                            </>
                                        ) : (
                                            <>
                                                <FaShoppingCart />
                                                Obtenir le prix depuis la Chine
                                            </>
                                        )}
                                    </button>
                                </div>

                                {/* Résultats */}
                                {resultat && !resultat.error && (
                                    <div style={styles.resultatCard}>

                                        {/* Prix en Chine */}
                                        <div style={styles.section}>
                                            <h4 style={styles.sectionTitle}>
                                                🇨🇳 Prix en Chine (CNY)
                                            </h4>
                                            <div style={styles.prixRow}>
                                                <div style={styles.prixBox}>
                                                    <span style={styles.prixLabel}>Min</span>
                                                    <span style={styles.prixValeur}>
                                                        ¥{resultat.prixChine.min_cny}
                                                    </span>
                                                </div>
                                                <div style={styles.prixBox}>
                                                    <span style={styles.prixLabel}>Moyen</span>
                                                    <span style={{
                                                        ...styles.prixValeur,
                                                        color: '#f59e0b',
                                                        fontSize: '22px'
                                                    }}>
                                                        ¥{resultat.prixChine.moyen_cny}
                                                    </span>
                                                </div>
                                                <div style={styles.prixBox}>
                                                    <span style={styles.prixLabel}>Max</span>
                                                    <span style={styles.prixValeur}>
                                                        ¥{resultat.prixChine.max_cny}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Taux de change */}
                                        <div style={styles.tauxRow}>
                                            <span style={styles.tauxLabel}>
                                                💱 Taux CNY → MAD
                                            </span>
                                            <span style={styles.tauxValeur}>
                                                1 CNY = {resultat.tauxCNYMAD} MAD
                                            </span>
                                        </div>

                                        {/* Prix MAD avant frais */}
                                        <div style={styles.section}>
                                            <h4 style={styles.sectionTitle}>
                                                🇲🇦 Prix en MAD (avant frais)
                                            </h4>
                                            <div style={styles.prixRow}>
                                                <div style={styles.prixBox}>
                                                    <span style={styles.prixLabel}>Min</span>
                                                    <span style={styles.prixValeur}>
                                                        {resultat.prixMADAvantFrais.min} MAD
                                                    </span>
                                                </div>
                                                <div style={styles.prixBox}>
                                                    <span style={styles.prixLabel}>Moyen</span>
                                                    <span style={styles.prixValeur}>
                                                        {resultat.prixMADAvantFrais.moyen} MAD
                                                    </span>
                                                </div>
                                                <div style={styles.prixBox}>
                                                    <span style={styles.prixLabel}>Max</span>
                                                    <span style={styles.prixValeur}>
                                                        {resultat.prixMADAvantFrais.max} MAD
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Détail des frais */}
                                        <div style={styles.section}>
                                            <h4 style={styles.sectionTitle}>
                                                📋 Frais d'importation Chine → Maroc
                                                ({resultat.fraisImportation.total_pourcentage}%)
                                            </h4>
                                            {resultat.fraisImportation.details.map((f, i) => (
                                                <div key={i} style={styles.fraisItem}>
                                                    <span style={styles.fraisNom}>
                                                        {f.description}
                                                    </span>
                                                    <span style={styles.fraisPourcentage}>
                                                        {f.valeur}%
                                                    </span>
                                                </div>
                                            ))}
                                        </div>

                                        {/* Prix final */}
                                        <div style={styles.prixFinalCard}>
                                            <div style={styles.prixFinalTitle}>
                                                ✅ PRIX FINAL AU MAROC (x{resultat.quantite})
                                            </div>
                                            <div style={styles.prixFinalRow}>
                                                <div style={styles.prixFinalBox}>
                                                    <span style={styles.prixFinalLabel}>
                                                        Prix Min
                                                    </span>
                                                    <span style={styles.prixFinalValeur}>
                                                        {resultat.prixFinalMAD.min} MAD
                                                    </span>
                                                </div>
                                                <div style={{
                                                    ...styles.prixFinalBox,
                                                    backgroundColor: '#f59e0b20',
                                                    border: '2px solid #f59e0b'
                                                }}>
                                                    <span style={styles.prixFinalLabel}>
                                                        Prix Moyen
                                                    </span>
                                                    <span style={{
                                                        ...styles.prixFinalValeur,
                                                        color: '#f59e0b',
                                                        fontSize: '26px'
                                                    }}>
                                                        {resultat.prixFinalMAD.moyen} MAD
                                                    </span>
                                                </div>
                                                <div style={styles.prixFinalBox}>
                                                    <span style={styles.prixFinalLabel}>
                                                        Prix Max
                                                    </span>
                                                    <span style={styles.prixFinalValeur}>
                                                        {resultat.prixFinalMAD.max} MAD
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Fabricants recommandés */}
                                        {resultat.fabricants?.length > 0 && (
                                            <div style={styles.section}>
                                                <h4 style={styles.sectionTitle}>
                                                    🏭 Fabricants recommandés
                                                </h4>
                                                <div style={styles.fabricantsList}>
                                                    {resultat.fabricants.map((f, i) => (
                                                        <span key={i} style={styles.fabricantTag}>
                                                            {f}
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {/* Notes */}
                                        {resultat.notes && (
                                            <div style={styles.notes}>
                                                💡 {resultat.notes}
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* Erreur */}
                                {resultat?.error && (
                                    <div style={styles.errorCard}>
                                        ❌ {resultat.error}
                                    </div>
                                )}
                            </>
                        ) : (
                            <div style={styles.emptyState}>
                                <div style={styles.emptyIcon}>👆</div>
                                <p style={styles.emptyText}>
                                    Sélectionnez un article dans la liste
                                    pour obtenir son prix depuis la Chine
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* État initial */}
            {!categorieActive && (
                <div style={styles.initialState}>
                    <div style={styles.initialIcon}>⚡</div>
                    <p style={styles.initialText}>
                        Cliquez sur une catégorie pour voir les articles disponibles
                    </p>
                </div>
            )}
        </div>
    );
}

// Styles
const styles = {
    container: {
        padding: '30px',
        backgroundColor: '#0f172a',
        minHeight: 'calc(100vh - 70px)',
        color: 'white'
    },
    header: {
        textAlign: 'center',
        marginBottom: '35px'
    },
    title: {
        fontSize: '28px',
        fontWeight: 'bold',
        margin: '0 0 10px 0'
    },
    subtitle: {
        color: '#94a3b8',
        fontSize: '14px',
        margin: 0
    },

    // Catégories inclinées
    categoriesWrapper: {
        display: 'flex',
        flexWrap: 'wrap',
        gap: '10px',
        justifyContent: 'center',
        marginBottom: '35px'
    },
    categorieBtn: {
        border: '2px solid',
        borderRadius: '8px',
        padding: '0',
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        outline: 'none',
        minWidth: '160px'
    },
    categorieBtnInner: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '12px 20px',
        transform: 'skewX(8deg)',
        gap: '5px'
    },
    categorieIcone: {
        fontSize: '24px'
    },
    categorieNom: {
        fontSize: '12px',
        fontWeight: 'bold',
        textAlign: 'center',
        lineHeight: '1.3'
    },

    // Contenu principal
    mainContent: {
        display: 'grid',
        gridTemplateColumns: '320px 1fr',
        gap: '20px',
        alignItems: 'start'
    },

    // Panel articles
    articlesPanel: {
        backgroundColor: '#1e293b',
        borderRadius: '16px',
        border: '1px solid #334155',
        overflow: 'hidden'
    },
    articlesPanelHeader: {
        padding: '15px 20px',
        borderBottom: '1px solid #334155',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
    },
    panelTitle: {
        fontSize: '15px',
        fontWeight: 'bold',
        margin: 0
    },
    compteur: {
        backgroundColor: '#334155',
        color: '#94a3b8',
        padding: '3px 10px',
        borderRadius: '12px',
        fontSize: '12px'
    },

    // Barre de recherche
    searchBar: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '10px 15px',
        borderBottom: '1px solid #334155',
        backgroundColor: '#0f172a'
    },
    searchIcon: {
        color: '#64748b',
        fontSize: '14px',
        flexShrink: 0
    },
    searchInput: {
        flex: 1,
        border: 'none',
        outline: 'none',
        backgroundColor: 'transparent',
        color: 'white',
        fontSize: '13px'
    },
    clearIcon: {
        color: '#64748b',
        cursor: 'pointer',
        fontSize: '14px'
    },

    // Liste des articles
    articlesList: {
        maxHeight: '500px',
        overflowY: 'auto'
    },
    articleItem: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '10px 15px',
        cursor: 'pointer',
        borderBottom: '1px solid #1e293b',
        transition: 'all 0.2s'
    },
    articleNom: {
        fontSize: '13px',
        color: '#e2e8f0'
    },
    selectedBadge: {
        width: '20px',
        height: '20px',
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '11px',
        color: 'white',
        flexShrink: 0
    },

    // Panel prix
    prixPanel: {
        display: 'flex',
        flexDirection: 'column',
        gap: '15px'
    },
    articleSelectionneCard: {
        backgroundColor: '#1e293b',
        borderRadius: '16px',
        padding: '20px',
        border: '1px solid #334155'
    },
    articleSelectionneNom: {
        fontSize: '18px',
        fontWeight: 'bold',
        marginBottom: '15px',
        color: 'white'
    },
    quantiteRow: {
        display: 'flex',
        alignItems: 'center',
        gap: '15px',
        marginBottom: '15px'
    },
    label: {
        color: '#94a3b8',
        fontSize: '14px',
        fontWeight: '600'
    },
    quantiteControls: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px'
    },
    qtyBtn: {
        width: '32px',
        height: '32px',
        borderRadius: '8px',
        border: '1px solid #334155',
        backgroundColor: '#0f172a',
        color: 'white',
        fontSize: '18px',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
    },
    qtyInput: {
        width: '60px',
        textAlign: 'center',
        padding: '5px',
        backgroundColor: '#0f172a',
        border: '1px solid #334155',
        borderRadius: '8px',
        color: 'white',
        fontSize: '16px',
        outline: 'none'
    },
    prixBtn: {
        width: '100%',
        padding: '14px',
        border: 'none',
        borderRadius: '10px',
        color: 'white',
        fontSize: '15px',
        fontWeight: 'bold',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '10px'
    },

    // Résultats
    resultatCard: {
        backgroundColor: '#1e293b',
        borderRadius: '16px',
        padding: '20px',
        border: '1px solid #334155',
        display: 'flex',
        flexDirection: 'column',
        gap: '15px'
    },
    section: {
        borderBottom: '1px solid #334155',
        paddingBottom: '15px'
    },
    sectionTitle: {
        fontSize: '14px',
        fontWeight: 'bold',
        color: '#94a3b8',
        marginBottom: '10px'
    },
    prixRow: {
        display: 'grid',
        gridTemplateColumns: '1fr 1fr 1fr',
        gap: '10px'
    },
    prixBox: {
        backgroundColor: '#0f172a',
        borderRadius: '10px',
        padding: '12px',
        textAlign: 'center',
        border: '1px solid #334155'
    },
    prixLabel: {
        display: 'block',
        fontSize: '11px',
        color: '#64748b',
        marginBottom: '5px'
    },
    prixValeur: {
        display: 'block',
        fontSize: '16px',
        fontWeight: 'bold',
        color: 'white'
    },
    tauxRow: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '8px 12px',
        backgroundColor: '#0f172a',
        borderRadius: '8px'
    },
    tauxLabel: {
        color: '#94a3b8',
        fontSize: '13px'
    },
    tauxValeur: {
        color: '#10b981',
        fontWeight: 'bold',
        fontSize: '13px'
    },
    fraisItem: {
        display: 'flex',
        justifyContent: 'space-between',
        padding: '6px 0',
        borderBottom: '1px solid #334155',
        fontSize: '13px'
    },
    fraisNom: {
        color: '#e2e8f0'
    },
    fraisPourcentage: {
        color: '#ef4444',
        fontWeight: 'bold'
    },

    // Prix final
    prixFinalCard: {
        backgroundColor: '#0f172a',
        borderRadius: '12px',
        padding: '20px',
        border: '2px solid #f59e0b'
    },
    prixFinalTitle: {
        textAlign: 'center',
        fontWeight: 'bold',
        color: '#f59e0b',
        marginBottom: '15px',
        fontSize: '14px'
    },
    prixFinalRow: {
        display: 'grid',
        gridTemplateColumns: '1fr 1fr 1fr',
        gap: '10px'
    },
    prixFinalBox: {
        backgroundColor: '#1e293b',
        borderRadius: '10px',
        padding: '15px',
        textAlign: 'center',
        border: '1px solid #334155'
    },
    prixFinalLabel: {
        display: 'block',
        fontSize: '11px',
        color: '#94a3b8',
        marginBottom: '8px'
    },
    prixFinalValeur: {
        display: 'block',
        fontSize: '20px',
        fontWeight: 'bold',
        color: 'white'
    },

    // Fabricants
    fabricantsList: {
        display: 'flex',
        flexWrap: 'wrap',
        gap: '8px'
    },
    fabricantTag: {
        padding: '5px 12px',
        backgroundColor: '#334155',
        borderRadius: '15px',
        fontSize: '12px',
        color: '#e2e8f0'
    },

    // Notes
    notes: {
        padding: '12px',
        backgroundColor: '#1e3a5f',
        borderRadius: '8px',
        fontSize: '13px',
        color: '#93c5fd',
        lineHeight: '1.6'
    },

    // États
    loading: {
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        padding: '20px',
        color: '#94a3b8',
        fontSize: '14px'
    },
    spinner: {
        animation: 'spin 1s linear infinite'
    },
    emptyState: {
        backgroundColor: '#1e293b',
        borderRadius: '16px',
        padding: '60px 20px',
        textAlign: 'center',
        border: '1px solid #334155'
    },
    emptyIcon: {
        fontSize: '48px',
        marginBottom: '15px'
    },
    emptyText: {
        color: '#64748b',
        fontSize: '15px',
        lineHeight: '1.6'
    },
    initialState: {
        textAlign: 'center',
        padding: '60px 20px'
    },
    initialIcon: {
        fontSize: '60px',
        marginBottom: '15px'
    },
    initialText: {
        color: '#64748b',
        fontSize: '16px'
    },
    errorCard: {
        backgroundColor: '#1e293b',
        borderRadius: '12px',
        padding: '20px',
        color: '#ef4444',
        border: '1px solid #ef4444'
    }
};

export default CataloguePage;