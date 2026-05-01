import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import {
    FaShoppingCart, FaRobot, FaEdit,
    FaSpinner, FaCheckCircle, FaArrowRight,
    FaExchangeAlt, FaCalculator, FaInfoCircle,
    FaShieldAlt
} from 'react-icons/fa';

// ── Pays ──────────────────────────────────────────────
const PAYS_ACHAT = [
    'Chine', 'Turquie', 'Inde', 'Allemagne', 'France',
    'Italie', 'Espagne', 'États-Unis', 'Japon',
    'Corée du Sud', 'Émirats Arabes Unis', 'Arabie Saoudite'
];
const PAYS_INTER = [
    'Maroc', 'France', 'Tunisie', 'Algérie',
    'Émirats Arabes Unis', 'Arabie Saoudite'
];
const PAYS_VENTE = [
    'Maroc', 'Algérie', 'Tunisie', 'Sénégal',
    "Côte d'Ivoire", 'Mali', 'Mauritanie',
    'Égypte', 'France', 'Espagne',
    'Arabie Saoudite', 'Émirats Arabes Unis'
];
const FLAGS = {
    'Chine': '🇨🇳', 'Turquie': '🇹🇷', 'Inde': '🇮🇳',
    'Allemagne': '🇩🇪', 'France': '🇫🇷', 'Italie': '🇮🇹',
    'Espagne': '🇪🇸', 'États-Unis': '🇺🇸', 'Japon': '🇯🇵',
    'Corée du Sud': '🇰🇷', 'Émirats Arabes Unis': '🇦🇪',
    'Arabie Saoudite': '🇸🇦', 'Maroc': '🇲🇦', 'Algérie': '🇩🇿',
    'Tunisie': '🇹🇳', 'Sénégal': '🇸🇳', "Côte d'Ivoire": '🇨🇮',
    'Mali': '🇲🇱', 'Mauritanie': '🇲🇷', 'Égypte': '🇪🇬'
};
const flag = (p) => FLAGS[p] || '🌍';

// ── Slider ────────────────────────────────────────────
function SliderField({
    label, name, value, onChange,
    min = 0, max = 100, step = 1,
    color = '#f59e0b', disabled = false
}) {
    return (
        <div style={{ marginBottom: 18 }}>
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 8
            }}>
                <label style={{
                    color: '#94a3b8',
                    fontSize: 13,
                    fontWeight: 600
                }}>
                    {label}
                </label>
                <span style={{
                    backgroundColor: disabled ? '#1e293b' : color + '22',
                    color:           disabled ? '#475569' : color,
                    border:         `1px solid ${disabled ? '#334155' : color}`,
                    borderRadius:    20,
                    padding:         '3px 14px',
                    fontSize:        15,
                    fontWeight:      'bold',
                    minWidth:        60,
                    textAlign:       'center'
                }}>
                    {disabled ? '0%' : `${value}%`}
                </span>
            </div>
            <input
                type="range"
                name={name}
                value={disabled ? 0 : value}
                onChange={onChange}
                min={min}
                max={max}
                step={step}
                disabled={disabled}
                style={{
                    width:       '100%',
                    accentColor: color,
                    opacity:     disabled ? 0.35 : 1,
                    height:      6,
                    cursor:      disabled ? 'not-allowed' : 'pointer'
                }}
            />
            <div style={{
                display:        'flex',
                justifyContent: 'space-between',
                color:          '#475569',
                fontSize:       11,
                marginTop:      4
            }}>
                <span>{min}%</span>
                <span style={{ color: '#334155' }}>← Glissez →</span>
                <span>{max}%</span>
            </div>
        </div>
    );
}

// ── Champ ─────────────────────────────────────────────
function Field({ label, children }) {
    return (
        <div style={{ marginBottom: 14 }}>
            <label style={{
                display:      'block',
                color:        '#94a3b8',
                fontSize:     13,
                marginBottom: 6,
                fontWeight:   600
            }}>
                {label}
            </label>
            {children}
        </div>
    );
}

// ── Ligne tableau ─────────────────────────────────────
function TR({ label, val, dev, color, bold, bg }) {
    return (
        <tr style={{
            backgroundColor: bg || 'transparent',
            borderBottom:    '1px solid #1e293b'
        }}>
            <td style={{
                padding:    '10px 14px',
                color:      bold ? 'white' : '#cbd5e1',
                fontWeight: bold ? 'bold'  : 'normal',
                fontSize:   14
            }}>
                {label}
            </td>
            <td style={{
                padding:    '10px 14px',
                textAlign:  'right',
                color:      color || (bold ? 'white' : '#e2e8f0'),
                fontWeight: bold ? 'bold' : '500',
                fontSize:   bold ? 15 : 14
            }}>
                {val}
            </td>
            <td style={{
                padding:   '10px 14px',
                textAlign: 'right',
                color:     '#64748b',
                fontSize:  12
            }}>
                {dev}
            </td>
        </tr>
    );
}

// ── En-tête groupe ────────────────────────────────────
function GH({ label }) {
    return (
        <tr style={{ backgroundColor: '#0f172a' }}>
            <td colSpan={3} style={{
                padding:       '8px 14px',
                color:         '#93c5fd',
                fontSize:      11,
                fontWeight:    700,
                textTransform: 'uppercase',
                letterSpacing: '0.1em'
            }}>
                {label}
            </td>
        </tr>
    );
}

// ── Ligne footer tableau ──────────────────────────────
function FTR({ label, val, dev, bg = '#10b981', color = 'white', valSize = 18 }) {
    return (
        <tr style={{ backgroundColor: bg }}>
            <td style={{ padding: '13px 14px', color, fontWeight: 'bold', fontSize: 14 }}>
                {label}
            </td>
            <td style={{
                padding:    '13px 14px',
                textAlign:  'right',
                color,
                fontWeight: 'bold',
                fontSize:   valSize
            }}>
                {val}
            </td>
            <td style={{
                padding:    '13px 14px',
                textAlign:  'right',
                color,
                fontWeight: 'bold',
                fontSize:   13
            }}>
                {dev}
            </td>
        </tr>
    );
}

// ── Boîte pays ────────────────────────────────────────
function PaysBox({ country, role }) {
    return (
        <div style={{
            display:       'flex',
            flexDirection: 'column',
            alignItems:    'center',
            gap:           3
        }}>
            <span style={{ fontSize: 28 }}>{flag(country)}</span>
            <span style={{ fontWeight: 'bold', fontSize: 13, color: 'white' }}>
                {country}
            </span>
            <span style={{ fontSize: 11, color: '#64748b' }}>{role}</span>
        </div>
    );
}

// ══════════════════════════════════════════════════════
// PAGE PRINCIPALE
// ══════════════════════════════════════════════════════
export default function CommercialPage() {

    const [mode, setMode] = useState('ia');

    const [form, setForm] = useState({
        article:         '',
        quantite:        1,
        paysAchat:       'Chine',
        paysVendeur:     'Maroc',
        paysVente:       'Sénégal',
        vendeurDirect:   false,
        margeVendeur:    0,
        transportPct:    0,
        dedouanementPct: 0,
        taxePct:         0,
        produitExonere:  false,
        provisionRisque: false
    });

    const [manuel, setManuel] = useState({
        montantMarchandiseTotal: '',
        deviseManuel: 'CNY'
    });

    const [etapes,   setEtapes]   = useState([]);
    const [loading,  setLoading]  = useState(false);
    const [resultat, setResultat] = useState(null);
    const [rapport,  setRapport]  = useState('');

    const handleChange = (e) => {
        const value = e.target.type === 'checkbox'
            ? e.target.checked
            : e.target.value;
        setForm(prev => ({ ...prev, [e.target.name]: value }));
    };

    const handleManuelChange = (e) => {
        setManuel(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setEtapes([]);
        setResultat(null);
        setRapport('');

        try {
            const endpoint = mode === 'ia'
                ? 'http://localhost:5000/api/commercial/calculer'
                : 'http://localhost:5000/api/commercial/calculer-manuel';

            const body = mode === 'ia'
                ? { ...form }
                : { ...form, ...manuel };

            const response = await fetch(endpoint, {
                method:  'POST',
                headers: { 'Content-Type': 'application/json' },
                body:    JSON.stringify(body)
            });

            const reader  = response.body.getReader();
            const decoder = new TextDecoder();

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                const lines = decoder.decode(value).split('\n');
                for (const line of lines) {
                    if (!line.startsWith('data: ')) continue;
                    try {
                        const d = JSON.parse(line.slice(6));
                        if (d.type === 'etape')    setEtapes(p => [...p, d.message]);
                        if (d.type === 'resultat') setResultat(d.data);
                        if (d.type === 'content')  setRapport(p => p + d.content);
                    } catch {}
                }
            }
        } catch {
            setEtapes(p => [...p, '❌ Erreur de connexion.']);
        }
        setLoading(false);
    };

    const r = resultat;

    return (
        <div style={S.page}>

            {/* ── HEADER ── */}
            <div style={S.header}>
                <FaShoppingCart style={{ fontSize: 36, color: '#f59e0b' }} />
                <div>
                    <h1 style={{ fontSize: 26, margin: 0, fontWeight: 'bold' }}>
                        Calculateur Commercial
                    </h1>
                    <p style={{ color: '#94a3b8', margin: 0, fontSize: 14 }}>
                        Marchandise + Charges → Coût de revient → Prix de vente
                    </p>
                </div>
            </div>

            {/* ── SWITCH MODE ── */}
            <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
                {[
                    {
                        key:         'ia',
                        icon:        <FaRobot style={{ fontSize: 18 }} />,
                        titre:       'Recherche automatique IA',
                        desc:        "L'IA estime le prix de la marchandise",
                        activeColor: '#f59e0b',
                        activeText:  '#000'
                    },
                    {
                        key:         'manuel',
                        icon:        <FaEdit style={{ fontSize: 18 }} />,
                        titre:       'Données manuelles',
                        desc:        'Vous entrez le montant total de la marchandise',
                        activeColor: '#3b82f6',
                        activeText:  'white'
                    }
                ].map(btn => (
                    <button
                        key={btn.key}
                        onClick={() => setMode(btn.key)}
                        style={{
                            display:         'flex',
                            alignItems:      'center',
                            gap:             12,
                            padding:         '14px 20px',
                            border:          '2px solid',
                            borderRadius:    12,
                            cursor:          'pointer',
                            flex:            1,
                            transition:      'all 0.25s',
                            backgroundColor: mode === btn.key ? btn.activeColor : '#1e293b',
                            color:           mode === btn.key ? btn.activeText  : '#94a3b8',
                            borderColor:     mode === btn.key ? btn.activeColor : '#334155'
                        }}
                    >
                        {btn.icon}
                        <div style={{ textAlign: 'left' }}>
                            <div style={{ fontWeight: 'bold', fontSize: 14 }}>
                                {btn.titre}
                            </div>
                            <div style={{ fontSize: 11, opacity: 0.8 }}>
                                {btn.desc}
                            </div>
                        </div>
                    </button>
                ))}
            </div>

            {/* ── INFO BAR ── */}
            <div style={{
                display:         'flex',
                alignItems:      'flex-start',
                gap:             10,
                padding:         '12px 16px',
                borderRadius:    10,
                border:          `1px solid ${mode === 'ia' ? '#f59e0b' : '#3b82f6'}`,
                backgroundColor: '#1e293b',
                marginBottom:    24
            }}>
                <FaInfoCircle style={{
                    color:      mode === 'ia' ? '#f59e0b' : '#3b82f6',
                    marginTop:  2,
                    flexShrink: 0
                }} />
                <span style={{ color: '#cbd5e1', fontSize: 13 }}>
                    {mode === 'ia'
                        ? `Mode IA : L'intelligence artificielle estime le prix de la marchandise dans le pays source, puis applique votre formule.`
                        : `Mode manuel : Vous entrez le montant total de la marchandise, puis le système applique votre formule.`
                    }
                </span>
            </div>

            <div style={S.layout}>

                {/* ══ FORMULAIRE ══ */}
                <div style={S.card}>
                    <h2 style={S.cardTitle}>
                        {mode === 'ia'
                            ? <><FaRobot style={{ color: '#f59e0b' }} /> Paramètres IA</>
                            : <><FaEdit  style={{ color: '#3b82f6' }} /> Paramètres manuels</>
                        }
                    </h2>

                    <form onSubmit={handleSubmit}>

                        {/* Article */}
                        <Field label="📦 Article">
                            <input
                                name="article"
                                value={form.article}
                                onChange={handleChange}
                                placeholder="Ex : disjoncteur 32A, câble 2.5mm²..."
                                style={S.input}
                                required
                            />
                        </Field>

                        {/* Quantité */}
                        <Field label="🔢 Quantité totale">
                            <input
                                type="number"
                                name="quantite"
                                value={form.quantite}
                                onChange={handleChange}
                                min="1"
                                style={S.input}
                            />
                        </Field>

                        {/* Pays source */}
                        <Field label="🌏 Pays source (achat)">
                            <select
                                name="paysAchat"
                                value={form.paysAchat}
                                onChange={handleChange}
                                style={S.input}
                            >
                                {PAYS_ACHAT.map(p => (
                                    <option key={p} value={p}>{flag(p)} {p}</option>
                                ))}
                            </select>
                        </Field>

                        {/* Montant manuel */}
                        {mode === 'manuel' && (
                            <div style={{
                                backgroundColor: '#0f172a',
                                borderRadius:    12,
                                padding:         16,
                                marginBottom:    16,
                                border:          '1px solid #3b82f6'
                            }}>
                                <div style={{
                                    color:        '#3b82f6',
                                    fontWeight:   'bold',
                                    fontSize:     14,
                                    marginBottom: 12
                                }}>
                                    ✍️ Vos données
                                </div>

                                <Field label="💰 Montant total de la marchandise">
                                    <input
                                        type="number"
                                        name="montantMarchandiseTotal"
                                        value={manuel.montantMarchandiseTotal}
                                        onChange={handleManuelChange}
                                        placeholder="Ex : 5000"
                                        style={S.input}
                                        min="0"
                                        step="0.01"
                                        required
                                    />
                                </Field>

                                <Field label="💱 Devise">
                                    <select
                                        name="deviseManuel"
                                        value={manuel.deviseManuel}
                                        onChange={handleManuelChange}
                                        style={S.input}
                                    >
                                        {['CNY','USD','EUR','TRY','INR',
                                          'MAD','AED','SAR','JPY'].map(d => (
                                            <option key={d} value={d}>{d}</option>
                                        ))}
                                    </select>
                                </Field>
                            </div>
                        )}

                        {/* Vente directe */}
                        <div style={{
                            marginBottom:    16,
                            padding:         14,
                            backgroundColor: '#0f172a',
                            borderRadius:    10,
                            border:          '1px solid #334155'
                        }}>
                            <label style={{
                                display:    'flex',
                                alignItems: 'center',
                                gap:        8,
                                color:      '#e2e8f0',
                                fontSize:   14,
                                cursor:     'pointer'
                            }}>
                                <input
                                    type="checkbox"
                                    name="vendeurDirect"
                                    checked={form.vendeurDirect}
                                    onChange={handleChange}
                                    style={{
                                        accentColor: '#f59e0b',
                                        width:  16,
                                        height: 16
                                    }}
                                />
                                <FaExchangeAlt style={{ color: '#f59e0b' }} />
                                Vente directe (sans pays intermédiaire)
                            </label>
                        </div>

                        {/* Pays intermédiaire */}
                        {!form.vendeurDirect && (
                            <Field label="🏪 Pays intermédiaire (votre pays)">
                                <select
                                    name="paysVendeur"
                                    value={form.paysVendeur}
                                    onChange={handleChange}
                                    style={S.input}
                                >
                                    {PAYS_INTER.map(p => (
                                        <option key={p} value={p}>{flag(p)} {p}</option>
                                    ))}
                                </select>
                            </Field>
                        )}

                        {/* Pays de vente */}
                        <Field label="🌍 Pays de vente (client final)">
                            <select
                                name="paysVente"
                                value={form.paysVente}
                                onChange={handleChange}
                                style={S.input}
                            >
                                {PAYS_VENTE.map(p => (
                                    <option key={p} value={p}>{flag(p)} {p}</option>
                                ))}
                            </select>
                        </Field>

                        {/* ── SÉPARATEUR PARAMÈTRES ── */}
                        <div style={{
                            borderTop:  '1px solid #334155',
                            margin:     '20px 0',
                            paddingTop: 20
                        }}>
                            <p style={{
                                color:         '#64748b',
                                fontSize:      12,
                                marginBottom:  18,
                                textAlign:     'center',
                                letterSpacing: '0.05em'
                            }}>
                                ⚙️ PARAMÈTRES DE CALCUL
                            </p>

                            {/* Transport */}
                            <SliderField
                                label="🚚 Transport"
                                name="transportPct"
                                value={form.transportPct}
                                onChange={handleChange}
                                min={0} max={100} step={1}
                                color="#ef4444"
                            />

                            {/* Dédouanement */}
                            <SliderField
                                label="📄 Dédouanement"
                                name="dedouanementPct"
                                value={form.dedouanementPct}
                                onChange={handleChange}
                                min={0} max={100} step={1}
                                color="#f97316"
                            />

                            {/* Exonération taxes */}
                            <div style={{
                                marginBottom:    14,
                                padding:         12,
                                backgroundColor: '#0f172a',
                                borderRadius:    10,
                                border: `1px solid ${form.produitExonere ? '#10b981' : '#334155'}`
                            }}>
                                <label style={{
                                    display:    'flex',
                                    alignItems: 'center',
                                    gap:        10,
                                    color:      form.produitExonere ? '#10b981' : '#e2e8f0',
                                    fontSize:   14,
                                    cursor:     'pointer',
                                    fontWeight: form.produitExonere ? 'bold' : 'normal'
                                }}>
                                    <input
                                        type="checkbox"
                                        name="produitExonere"
                                        checked={form.produitExonere}
                                        onChange={handleChange}
                                        style={{
                                            accentColor: '#10b981',
                                            width:  16,
                                            height: 16
                                        }}
                                    />
                                    {form.produitExonere
                                        ? '✅ Produit exonéré de taxes (0%)'
                                        : '☐ Produit soumis aux taxes'
                                    }
                                </label>
                            </div>

                            {/* Taxes */}
                            <SliderField
                                label="🏛️ Taxes"
                                name="taxePct"
                                value={form.produitExonere ? 0 : form.taxePct}
                                onChange={handleChange}
                                min={0} max={100} step={1}
                                color="#8b5cf6"
                                disabled={form.produitExonere}
                            />

                            {/* ── PROVISION RISQUE ── */}
                            {/* CORRECTION : suppression de la propriété backgroundColor dupliquée */}
                            <div style={{
                                marginBottom:    18,
                                padding:         16,
                                borderRadius:    12,
                                border:          `2px solid ${form.provisionRisque ? '#f59e0b' : '#334155'}`,
                                transition:      'border-color 0.3s, background-color 0.3s',
                                backgroundColor: form.provisionRisque ? '#1a1200' : '#0f172a'
                            }}>
                                <label style={{
                                    display:    'flex',
                                    alignItems: 'flex-start',
                                    gap:        12,
                                    cursor:     'pointer'
                                }}>
                                    <input
                                        type="checkbox"
                                        name="provisionRisque"
                                        checked={form.provisionRisque}
                                        onChange={handleChange}
                                        style={{
                                            accentColor: '#f59e0b',
                                            width:       18,
                                            height:      18,
                                            marginTop:   2,
                                            flexShrink:  0
                                        }}
                                    />
                                    <div>
                                        <div style={{
                                            display:    'flex',
                                            alignItems: 'center',
                                            gap:        8,
                                            color:      form.provisionRisque ? '#f59e0b' : '#e2e8f0',
                                            fontSize:   14,
                                            fontWeight: form.provisionRisque ? 'bold' : 'normal'
                                        }}>
                                            <FaShieldAlt style={{
                                                color: form.provisionRisque ? '#f59e0b' : '#64748b'
                                            }} />
                                            Provision pour pannes / risques
                                            {form.provisionRisque && (
                                                <span style={{
                                                    backgroundColor: '#f59e0b',
                                                    color:           '#000',
                                                    borderRadius:    12,
                                                    padding:         '2px 10px',
                                                    fontSize:        12,
                                                    fontWeight:      'bold'
                                                }}>
                                                    + 10%
                                                </span>
                                            )}
                                        </div>
                                        <div style={{
                                            color:      form.provisionRisque ? '#d97706' : '#64748b',
                                            fontSize:   12,
                                            marginTop:  6,
                                            lineHeight: 1.5
                                        }}>
                                            Ajoute <strong>10% du montant de la marchandise</strong> au coût de revient
                                            pour couvrir les pannes, casses, pertes ou imprévus.
                                        </div>
                                        {form.provisionRisque && (
                                            <div style={{
                                                marginTop:       8,
                                                padding:         '6px 10px',
                                                backgroundColor: '#f59e0b15',
                                                borderRadius:    8,
                                                border:          '1px solid #f59e0b40',
                                                color:           '#fcd34d',
                                                fontSize:        12
                                            }}>
                                                ✅ Activée — la provision sera incluse dans le coût de revient
                                            </div>
                                        )}
                                    </div>
                                </label>
                            </div>

                            {/* Marge */}
                            <SliderField
                                label="📊 Marge bénéficiaire"
                                name="margeVendeur"
                                value={form.margeVendeur}
                                onChange={handleChange}
                                min={0} max={200} step={1}
                                color="#f59e0b"
                            />
                        </div>

                        {/* Bouton calculer */}
                        <button
                            type="submit"
                            disabled={loading}
                            style={{
                                width:           '100%',
                                padding:         14,
                                border:          'none',
                                borderRadius:    10,
                                fontSize:        15,
                                fontWeight:      'bold',
                                display:         'flex',
                                alignItems:      'center',
                                justifyContent:  'center',
                                gap:             8,
                                cursor:          loading ? 'not-allowed' : 'pointer',
                                opacity:         loading ? 0.7 : 1,
                                backgroundColor: mode === 'ia' ? '#f59e0b' : '#3b82f6',
                                color:           mode === 'ia' ? '#000'    : 'white'
                            }}
                        >
                            {loading
                                ? <><FaSpinner style={S.spin} /> Calcul en cours...</>
                                : mode === 'ia'
                                    ? <><FaRobot />      Calculer avec l'IA</>
                                    : <><FaCalculator /> Calculer avec mes données</>
                            }
                        </button>
                    </form>
                </div>

                {/* ══ RÉSULTATS ══ */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>

                    {/* Étapes */}
                    {etapes.length > 0 && (
                        <div style={S.card}>
                            <h3 style={S.cardTitle}>⚙️ Progression</h3>
                            {etapes.map((e, i) => (
                                <div key={i} style={{
                                    display:      'flex',
                                    alignItems:   'center',
                                    gap:          10,
                                    padding:      '7px 0',
                                    borderBottom: '1px solid #334155',
                                    fontSize:     14,
                                    color:        '#e2e8f0'
                                }}>
                                    <FaCheckCircle style={{ color: '#10b981', flexShrink: 0 }} />
                                    {e}
                                </div>
                            ))}
                            {loading && (
                                <div style={{
                                    display:    'flex',
                                    alignItems: 'center',
                                    gap:        10,
                                    padding:    '7px 0',
                                    fontSize:   14,
                                    color:      '#f59e0b'
                                }}>
                                    <FaSpinner style={S.spin} /> En cours...
                                </div>
                            )}
                        </div>
                    )}

                    {/* Tableau résultat */}
                    {r && (
                        <div style={S.card}>

                            {/* Titre + badge source */}
                            <div style={{
                                display:      'flex',
                                alignItems:   'center',
                                gap:          12,
                                marginBottom: 20
                            }}>
                                <h3 style={{ ...S.cardTitle, margin: 0 }}>
                                    💰 Résultat du calcul
                                </h3>
                                <span style={{
                                    padding:         '4px 14px',
                                    borderRadius:    20,
                                    fontSize:        12,
                                    fontWeight:      'bold',
                                    backgroundColor: r.source === 'manuel' ? '#3b82f620' : '#f59e0b20',
                                    color:           r.source === 'manuel' ? '#3b82f6'   : '#f59e0b',
                                    border:          `1px solid ${r.source === 'manuel' ? '#3b82f6' : '#f59e0b'}`
                                }}>
                                    {r.source === 'manuel' ? '✍️ Manuel' : '🤖 IA'}
                                </span>
                            </div>

                            {/* Trajet */}
                            <div style={{
                                display:         'flex',
                                alignItems:      'center',
                                justifyContent:  'center',
                                gap:             16,
                                marginBottom:    20,
                                padding:         16,
                                backgroundColor: '#0f172a',
                                borderRadius:    12,
                                border:          '1px solid #334155'
                            }}>
                                <PaysBox country={r.paysAchat} role="Source" />
                                <FaArrowRight style={{ color: '#f59e0b', fontSize: 18 }} />
                                {!r.vendeurDirect && r.paysInter && (
                                    <>
                                        <PaysBox country={r.paysInter} role="Intermédiaire" />
                                        <FaArrowRight style={{ color: '#f59e0b', fontSize: 18 }} />
                                    </>
                                )}
                                <PaysBox country={r.paysVente} role="Client" />
                            </div>

                            {/* TABLE */}
                            <div style={{ overflowX: 'auto' }}>
                                <table style={{
                                    width:          '100%',
                                    borderCollapse: 'collapse',
                                    fontSize:       14,
                                    marginBottom:   16
                                }}>
                                    <thead>
                                        <tr>
                                            {['Élément', 'Montant', 'Devise'].map((h, i) => (
                                                <th key={h} style={{
                                                    padding:         '10px 14px',
                                                    backgroundColor: '#0f172a',
                                                    color:           '#64748b',
                                                    fontSize:        11,
                                                    fontWeight:      700,
                                                    textTransform:   'uppercase',
                                                    letterSpacing:   '0.06em',
                                                    borderBottom:    '2px solid #334155',
                                                    textAlign:       i === 0 ? 'left' : 'right'
                                                }}>
                                                    {h}
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>

                                        {/* MARCHANDISE */}
                                        <GH label="🛒 MARCHANDISE" />

                                        {r.source === 'ia' && (
                                            <>
                                                <TR
                                                    label="Prix unitaire estimé (fourchette)"
                                                    val={`${r.puMin} – ${r.puMax}`}
                                                    dev={r.deviseAchat}
                                                />
                                                <TR
                                                    label="Prix unitaire moyen retenu"
                                                    val={r.puMoyen}
                                                    dev={r.deviseAchat}
                                                />
                                            </>
                                        )}

                                        {r.source === 'manuel' && (
                                            <TR
                                                label="Prix unitaire"
                                                val={r.puMoyen}
                                                dev={r.deviseAchat}
                                            />
                                        )}

                                        <TR
                                            label="Quantité"
                                            val={`× ${r.quantite}`}
                                            dev="unités"
                                        />
                                        <TR
                                            label="Montant total marchandise"
                                            val={r.montantMarchandiseSource}
                                            dev={r.deviseAchat}
                                            bold
                                            bg="#0f172a"
                                        />
                                        {r.deviseAchat !== r.deviseInter && (
                                            <>
                                                <TR
                                                    label={`Taux ${r.deviseAchat} → ${r.deviseInter}`}
                                                    val={r.tauxSrcInter}
                                                    dev="—"
                                                />
                                                <TR
                                                    label="Montant converti"
                                                    val={r.montantMarchandiseInter}
                                                    dev={r.deviseInter}
                                                    color="#f59e0b"
                                                    bold
                                                    bg="#0f172a"
                                                />
                                            </>
                                        )}

                                        {/* CHARGES */}
                                        <GH label="📦 CHARGES" />

                                        <TR
                                            label={`🚚 Transport (${r.transportPct}%)`}
                                            val={`+ ${r.transportMontant}`}
                                            dev={r.deviseInter}
                                            color="#ef4444"
                                        />
                                        <TR
                                            label={`📄 Dédouanement (${r.dedouanementPct}%)`}
                                            val={`+ ${r.dedouanementMontant}`}
                                            dev={r.deviseInter}
                                            color="#f97316"
                                        />
                                        <TR
                                            label={
                                                r.produitExonere
                                                    ? '🏛️ Taxes (produit exonéré)'
                                                    : `🏛️ Taxes (${r.taxePct}%)`
                                            }
                                            val={`+ ${r.taxesMontant}`}
                                            dev={r.deviseInter}
                                            color="#8b5cf6"
                                        />

                                        {/* PROVISION RISQUE */}
                                        {r.provisionRisque && (
                                            <TR
                                                label="🛡️ Provision pannes / risques (10%)"
                                                val={`+ ${r.provisionMontant}`}
                                                dev={r.deviseInter}
                                                color="#f59e0b"
                                            />
                                        )}

                                        {/* COÛT DE REVIENT */}
                                        <GH label="📊 COÛT DE REVIENT" />

                                        <TR
                                            label="COÛT TOTAL ARRIVÉE (toute la commande)"
                                            val={r.coutTotalArrivee}
                                            dev={r.deviseInter}
                                            bold
                                            bg="#1e3a5f"
                                        />
                                        <TR
                                            label={`÷ Quantité (${r.quantite} unités)`}
                                            val="÷"
                                            dev="—"
                                        />
                                        <TR
                                            label="✦ COÛT DE REVIENT UNITAIRE"
                                            val={r.coutRevientUnitaire}
                                            dev={r.deviseInter}
                                            bold
                                            color="#f59e0b"
                                            bg="#1e3a5f"
                                        />
                                        {r.deviseInter !== r.deviseVente && (
                                            <TR
                                                label={`En ${r.deviseVente}`}
                                                val={r.coutRevientUnitDevise}
                                                dev={r.deviseVente}
                                                color="#94a3b8"
                                            />
                                        )}

                                        {/* MARGE */}
                                        <GH label={`💹 MARGE BÉNÉFICIAIRE (${r.marge}%)`} />
                                        <TR
                                            label={`Coût revient × (1 + ${r.marge}/100)`}
                                            val="×"
                                            dev="—"
                                        />
                                        <TR
                                            label="Bénéfice par unité"
                                            val={`+ ${r.beneficeUnitaire}`}
                                            dev={r.deviseInter}
                                            color="#10b981"
                                        />

                                    </tbody>
                                    <tfoot>
                                        <FTR
                                            label="💎 PRIX DE VENTE / UNITÉ"
                                            val={r.prixVenteUnitaire}
                                            dev={r.deviseInter}
                                            bg="#1d4ed8"
                                            valSize={18}
                                        />
                                        {r.deviseInter !== r.deviseVente && (
                                            <FTR
                                                label={`💎 Prix vente/u en ${r.deviseVente}`}
                                                val={r.prixVenteUnitDevise}
                                                dev={r.deviseVente}
                                                bg="#1e40af"
                                                valSize={16}
                                            />
                                        )}
                                        <FTR
                                            label={`✅ PRIX VENTE TOTAL (× ${r.quantite} unités)`}
                                            val={r.prixVenteTotal}
                                            dev={r.deviseInter}
                                            bg="#10b981"
                                            valSize={20}
                                        />
                                        {r.deviseInter !== r.deviseVente && (
                                            <FTR
                                                label={`🌍 Équivalent ${r.deviseVente}`}
                                                val={r.prixVenteTotalDevise}
                                                dev={r.deviseVente}
                                                bg="#059669"
                                                color="#d1fae5"
                                                valSize={17}
                                            />
                                        )}
                                        <FTR
                                            label="💰 Bénéfice total"
                                            val={r.beneficeTotal}
                                            dev={r.deviseInter}
                                            bg="#1e293b"
                                            color="#10b981"
                                            valSize={16}
                                        />
                                    </tfoot>
                                </table>
                            </div>

                            {/* Fabricants (IA seulement) */}
                            {r.source === 'ia' && r.fabricants?.length > 0 && (
                                <div style={{ marginTop: 16 }}>
                                    <p style={{
                                        color:        '#94a3b8',
                                        fontSize:     13,
                                        marginBottom: 8
                                    }}>
                                        🏭 Fabricants recommandés :
                                    </p>
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                                        {r.fabricants.map((fab, i) => (
                                            <span key={i} style={{
                                                padding:         '4px 12px',
                                                backgroundColor: '#334155',
                                                borderRadius:    15,
                                                fontSize:        12,
                                                color:           '#e2e8f0'
                                            }}>
                                                {fab}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Rapport IA */}
                    {rapport && (
                        <div style={S.card}>
                            <h3 style={S.cardTitle}>🤖 Analyse & Conseils IA</h3>
                            <div style={S.markdown}>
                                <ReactMarkdown
                                    components={{
                                        h1: ({ children }) => (
                                            <h1 style={{
                                                color:         '#f59e0b',
                                                fontSize:      20,
                                                fontWeight:    'bold',
                                                marginBottom:  12,
                                                marginTop:     16,
                                                borderBottom:  '1px solid #334155',
                                                paddingBottom: 8
                                            }}>
                                                {children}
                                            </h1>
                                        ),
                                        h2: ({ children }) => (
                                            <h2 style={{
                                                color:        '#f59e0b',
                                                fontSize:     17,
                                                fontWeight:   'bold',
                                                marginBottom: 10,
                                                marginTop:    16
                                            }}>
                                                {children}
                                            </h2>
                                        ),
                                        h3: ({ children }) => (
                                            <h3 style={{
                                                color:        '#e2e8f0',
                                                fontSize:     15,
                                                fontWeight:   'bold',
                                                marginBottom: 8,
                                                marginTop:    14
                                            }}>
                                                {children}
                                            </h3>
                                        ),
                                        p: ({ children }) => (
                                            <p style={{
                                                color:        '#cbd5e1',
                                                fontSize:     14,
                                                lineHeight:   1.8,
                                                marginBottom: 10
                                            }}>
                                                {children}
                                            </p>
                                        ),
                                        strong: ({ children }) => (
                                            <strong style={{
                                                color:      '#f59e0b',
                                                fontWeight: 'bold'
                                            }}>
                                                {children}
                                            </strong>
                                        ),
                                        em: ({ children }) => (
                                            <em style={{ color: '#94a3b8' }}>
                                                {children}
                                            </em>
                                        ),
                                        ul: ({ children }) => (
                                            <ul style={{
                                                paddingLeft:  20,
                                                marginBottom: 10
                                            }}>
                                                {children}
                                            </ul>
                                        ),
                                        ol: ({ children }) => (
                                            <ol style={{
                                                paddingLeft:  20,
                                                marginBottom: 10
                                            }}>
                                                {children}
                                            </ol>
                                        ),
                                        li: ({ children }) => (
                                            <li style={{
                                                color:        '#cbd5e1',
                                                fontSize:     14,
                                                lineHeight:   1.8,
                                                marginBottom: 4
                                            }}>
                                                {children}
                                            </li>
                                        ),
                                        code: ({ children }) => (
                                            <code style={{
                                                backgroundColor: '#0f172a',
                                                color:           '#10b981',
                                                padding:         '2px 6px',
                                                borderRadius:    4,
                                                fontSize:        13,
                                                fontFamily:      'monospace'
                                            }}>
                                                {children}
                                            </code>
                                        ),
                                        blockquote: ({ children }) => (
                                            <blockquote style={{
                                                borderLeft:   '3px solid #f59e0b',
                                                paddingLeft:  14,
                                                marginLeft:   0,
                                                marginBottom: 10,
                                                color:        '#94a3b8',
                                                fontStyle:    'italic'
                                            }}>
                                                {children}
                                            </blockquote>
                                        ),
                                        hr: () => (
                                            <hr style={{
                                                border:    'none',
                                                borderTop: '1px solid #334155',
                                                margin:    '14px 0'
                                            }} />
                                        )
                                    }}
                                >
                                    {rapport}
                                </ReactMarkdown>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

// ── Styles globaux ────────────────────────────────────
const S = {
    page: {
        padding:         30,
        backgroundColor: '#0f172a',
        minHeight:       'calc(100vh - 70px)',
        color:           'white'
    },
    header: {
        display:      'flex',
        alignItems:   'center',
        gap:          15,
        marginBottom: 24
    },
    layout: {
        display:             'grid',
        gridTemplateColumns: '440px 1fr',
        gap:                 20,
        alignItems:          'start'
    },
    card: {
        backgroundColor: '#1e293b',
        borderRadius:    16,
        padding:         24,
        border:          '1px solid #334155'
    },
    cardTitle: {
        fontSize:     17,
        fontWeight:   'bold',
        marginBottom: 20,
        display:      'flex',
        alignItems:   'center',
        gap:          8,
        color:        'white'
    },
    input: {
        width:           '100%',
        padding:         '10px 14px',
        backgroundColor: '#0f172a',
        border:          '1px solid #334155',
        borderRadius:    8,
        color:           'white',
        fontSize:        14,
        outline:         'none',
        boxSizing:       'border-box'
    },
    spin: {
        animation: 'spin 1s linear infinite'
    },
    // CORRECTION : virgule ajoutée ci-dessus + accolade orpheline supprimée
    markdown: {
        color:      '#cbd5e1',
        fontSize:   14,
        lineHeight: 1.8
    }
};