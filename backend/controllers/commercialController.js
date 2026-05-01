const pool = require('../config/db');
const OpenAI = require('openai');
require('dotenv').config();

const client = new OpenAI({
    apiKey: process.env.OPENROUTER_API_KEY,
    baseURL: 'https://openrouter.ai/api/v1',
    defaultHeaders: {
        'HTTP-Referer': 'http://localhost:3000',
        'X-Title': 'SmartPrice Energy'
    }
});

const MODEL = 'openai/gpt-oss-120b:free';

const DEVISES = {
    'Chine':               'CNY',
    'Turquie':             'TRY',
    'Inde':                'INR',
    'Allemagne':           'EUR',
    'France':              'EUR',
    'Italie':              'EUR',
    'Espagne':             'EUR',
    'Belgique':            'EUR',
    'Pays-Bas':            'EUR',
    'Portugal':            'EUR',
    'États-Unis':          'USD',
    'Japon':               'JPY',
    'Corée du Sud':        'KRW',
    'Émirats Arabes Unis': 'AED',
    'Arabie Saoudite':     'SAR',
    'Maroc':               'MAD',
    'Algérie':             'DZD',
    'Tunisie':             'TND',
    'Sénégal':             'XOF',
    "Côte d'Ivoire":       'XOF',
    'Mali':                'XOF',
    'Mauritanie':          'MRU',
    'Égypte':              'EGP'
};

function devisePays(pays) {
    return DEVISES[pays] || 'USD';
}

function round(num, decimals = 2) {
    return Number(parseFloat(num || 0).toFixed(decimals));
}

async function getTaux(source, cible) {
    if (source === cible) return 1;
    try {
        let [direct] = await pool.execute(
            'SELECT taux FROM taux_change WHERE devise_source = ? AND devise_cible = ?',
            [source, cible]
        );
        if (direct.length > 0) return parseFloat(direct[0].taux);

        let [inverse] = await pool.execute(
            'SELECT taux FROM taux_change WHERE devise_source = ? AND devise_cible = ?',
            [cible, source]
        );
        if (inverse.length > 0) return 1 / parseFloat(inverse[0].taux);

        let [toMAD] = await pool.execute(
            'SELECT taux FROM taux_change WHERE devise_source = ? AND devise_cible = "MAD"',
            [source]
        );
        let [fromMAD] = await pool.execute(
            'SELECT taux FROM taux_change WHERE devise_source = "MAD" AND devise_cible = ?',
            [cible]
        );
        if (toMAD.length > 0 && fromMAD.length > 0) {
            return parseFloat(toMAD[0].taux) * parseFloat(fromMAD[0].taux);
        }

        return 1;
    } catch (error) {
        console.error('Erreur taux change:', error.message);
        return 1;
    }
}

async function estimerPrixIA(article, paysAchat, deviseAchat, quantite) {
    try {
        const response = await client.chat.completions.create({
            model: MODEL,
            messages: [
                {
                    role: 'system',
                    content: `Tu es expert en prix de gros internationaux.
Réponds UNIQUEMENT avec ce JSON :
{
  "prix_unitaire_min": X,
  "prix_unitaire_max": Y,
  "prix_unitaire_moyen": Z,
  "description": "...",
  "fabricants": ["..."],
  "conseils": "..."
}
X Y Z sont des nombres en ${deviseAchat}. Aucune phrase hors JSON.`
                },
                {
                    role: 'user',
                    content: `Estime le prix de gros de "${article}" en ${paysAchat}.
Quantité : ${quantite}. Devise : ${deviseAchat}.`
                }
            ],
            temperature: 0.2,
            max_tokens: 300
        });

        const content = response.choices[0].message.content.trim();
        const match = content.match(/\{[\s\S]*\}/);
        if (match) return JSON.parse(match[0]);

        return {
            prix_unitaire_min: 10,
            prix_unitaire_max: 30,
            prix_unitaire_moyen: 20,
            description: article,
            fabricants: [],
            conseils: ''
        };
    } catch (error) {
        console.error('Erreur estimation IA:', error.message);
        return {
            prix_unitaire_min: 10,
            prix_unitaire_max: 30,
            prix_unitaire_moyen: 20,
            description: article,
            fabricants: [],
            conseils: ''
        };
    }
}

// ══════════════════════════════════════════════════════
// CALCUL PRINCIPAL
// ══════════════════════════════════════════════════════
async function construireCalcul({
    source,
    article,
    quantite,
    paysAchat,
    paysVendeur,
    paysVente,
    vendeurDirect,
    deviseAchat,
    montantMarchandiseSource,
    margeVendeur,
    transportPct,
    dedouanementPct,
    taxePct,
    produitExonere,
    provisionRisque = false,
    puMin           = null,
    puMax           = null,
    puMoyen         = null,
    description     = '',
    fabricants      = [],
    conseils        = ''
}) {
    const qt           = parseInt(quantite)          || 1;
    const marge        = parseFloat(margeVendeur)    || 0;
    const transport    = parseFloat(transportPct)    || 0;
    const dedouanement = parseFloat(dedouanementPct) || 0;
    const taxe         = parseFloat(taxePct)         || 0;

    const paysInter   = vendeurDirect ? null : (paysVendeur || 'Maroc');
    const deviseInter = vendeurDirect
        ? devisePays(paysVente)
        : devisePays(paysInter);
    const deviseVente = devisePays(paysVente);

    // Conversion montant source → devise intermédiaire
    const tauxSrcInter            = await getTaux(deviseAchat, deviseInter);
    const montantMarchandiseInter = montantMarchandiseSource * tauxSrcInter;

    // Calcul des charges
    const transportMontant    = montantMarchandiseInter * (transport    / 100);
    const dedouanementMontant = montantMarchandiseInter * (dedouanement / 100);
    const taxesMontant        = produitExonere
        ? 0
        : montantMarchandiseInter * (taxe / 100);

    // Provision pannes/risques = 10% du montant marchandise (optionnel)
    const provisionMontant = provisionRisque
        ? montantMarchandiseInter * 0.10
        : 0;

    // Coût total arrivée
    const coutTotalArrivee =
        montantMarchandiseInter +
        transportMontant        +
        dedouanementMontant     +
        taxesMontant            +
        provisionMontant;

    // Coût de revient unitaire = coût total ÷ quantité
    const coutRevientUnitaire = coutTotalArrivee / qt;

    // Prix de vente = coût de revient × (1 + marge%)
    const prixVenteUnitaire = coutRevientUnitaire * (1 + marge / 100);
    const prixVenteTotal    = prixVenteUnitaire * qt;

    const beneficeUnitaire = prixVenteUnitaire - coutRevientUnitaire;
    const beneficeTotal    = prixVenteTotal    - coutTotalArrivee;

    // Conversion vers devise de vente
    const tauxInterVente        = await getTaux(deviseInter, deviseVente);
    const coutRevientUnitDevise = coutRevientUnitaire * tauxInterVente;
    const prixVenteUnitDevise   = prixVenteUnitaire   * tauxInterVente;
    const prixVenteTotalDevise  = prixVenteTotal      * tauxInterVente;

    return {
        source,
        article,
        quantite: qt,
        paysAchat,
        paysInter,
        paysVente,
        vendeurDirect,

        deviseAchat,
        deviseInter,
        deviseVente,

        puMin,
        puMax,
        puMoyen,

        montantMarchandiseSource: round(montantMarchandiseSource),
        tauxSrcInter:             round(tauxSrcInter, 4),
        montantMarchandiseInter:  round(montantMarchandiseInter),

        transportPct:     round(transport),
        transportMontant: round(transportMontant),

        dedouanementPct:     round(dedouanement),
        dedouanementMontant: round(dedouanementMontant),

        produitExonere: !!produitExonere,
        taxePct:        produitExonere ? 0 : round(taxe),
        taxesMontant:   round(taxesMontant),

        provisionRisque:  !!provisionRisque,
        provisionMontant: round(provisionMontant),

        coutTotalArrivee:      round(coutTotalArrivee),
        coutRevientUnitaire:   round(coutRevientUnitaire),
        coutRevientUnitDevise: round(coutRevientUnitDevise),

        marge:            round(marge),
        beneficeUnitaire: round(beneficeUnitaire),
        beneficeTotal:    round(beneficeTotal),

        prixVenteUnitaire:    round(prixVenteUnitaire),
        prixVenteTotal:       round(prixVenteTotal),
        prixVenteUnitDevise:  round(prixVenteUnitDevise),
        prixVenteTotalDevise: round(prixVenteTotalDevise),

        description,
        fabricants,
        conseils
    };
}

// ── Rapport IA ─────────────────────────────────────────
async function streamerRapport(send, r) {
    try {
        const trajet = r.vendeurDirect
            ? `${r.paysAchat} → ${r.paysVente} (direct)`
            : `${r.paysAchat} → ${r.paysInter} → ${r.paysVente}`;

        const response = await client.chat.completions.create({
            model: MODEL,
            messages: [
                {
                    role: 'system',
                    content: `Tu es expert en commerce international.
Rédige un rapport court, clair et professionnel en français avec emojis.`
                },
                {
                    role: 'user',
                    content: `
Article : ${r.article}
Trajet  : ${trajet}
Mode    : ${r.source === 'manuel' ? 'données manuelles' : 'recherche IA'}

Montant total marchandise  : ${r.montantMarchandiseSource} ${r.deviseAchat}
Transport (${r.transportPct}%)      : ${r.transportMontant} ${r.deviseInter}
Dédouanement (${r.dedouanementPct}%): ${r.dedouanementMontant} ${r.deviseInter}
Taxes                      : ${r.taxesMontant} ${r.deviseInter} ${r.produitExonere ? '(exonéré)' : `(${r.taxePct}%)`}
Provision pannes/risques   : ${r.provisionMontant} ${r.deviseInter} ${r.provisionRisque ? '(10% activée)' : '(non activée)'}
Coût total arrivé          : ${r.coutTotalArrivee} ${r.deviseInter}
Coût de revient / unité    : ${r.coutRevientUnitaire} ${r.deviseInter}
Marge (${r.marge}%)               : appliquée
Prix de vente / unité      : ${r.prixVenteUnitaire} ${r.deviseInter}
Prix de vente total        : ${r.prixVenteTotal} ${r.deviseInter}
Bénéfice total             : ${r.beneficeTotal} ${r.deviseInter}

Donne un résumé et 3 conseils pratiques.`
                }
            ],
            temperature: 0.3,
            max_tokens:  450,
            stream:      true
        });

        for await (const chunk of response) {
            const c = chunk.choices[0]?.delta?.content;
            if (c) send({ type: 'content', content: c });
        }
    } catch (error) {
        console.error('Erreur rapport IA:', error.message);
    }
}

// ══════════════════════════════════════════════════════
// MODE IA
// ══════════════════════════════════════════════════════
async function calculerPrixCommercial(req, res) {
    try {
        const {
            article,
            quantite         = 1,
            paysAchat,
            paysVendeur,
            paysVente,
            vendeurDirect    = false,
            margeVendeur     = 0,
            transportPct     = 0,
            dedouanementPct  = 0,
            taxePct          = 0,
            produitExonere   = false,
            provisionRisque  = false
        } = req.body;

        if (!article || !paysAchat || !paysVente) {
            return res.status(400).json({
                success: false,
                message: 'Article, pays achat et pays vente sont obligatoires.'
            });
        }

        res.setHeader('Content-Type',                'text/event-stream');
        res.setHeader('Cache-Control',               'no-cache');
        res.setHeader('Connection',                  'keep-alive');
        res.setHeader('Access-Control-Allow-Origin', '*');

        const send = (obj) => res.write(`data: ${JSON.stringify(obj)}\n\n`);

        const deviseAchat = devisePays(paysAchat);

        send({ type: 'etape', message: `🤖 Recherche du prix de "${article}" en ${paysAchat}...` });

        const estimation = await estimerPrixIA(article, paysAchat, deviseAchat, quantite);
        const puMoyen    = parseFloat(estimation.prix_unitaire_moyen) || 20;
        const montantMarchandiseSource = puMoyen * (parseInt(quantite) || 1);

        send({ type: 'etape', message: `📦 Prix estimé : ${puMoyen} ${deviseAchat}/u → Total : ${round(montantMarchandiseSource)} ${deviseAchat}` });
        send({ type: 'etape', message: `🚚 Transport : ${transportPct}%` });
        send({ type: 'etape', message: `📄 Dédouanement : ${dedouanementPct}%` });
        send({ type: 'etape', message: produitExonere ? '✅ Produit exonéré de taxes' : `🏛️ Taxes : ${taxePct}%` });
        send({ type: 'etape', message: provisionRisque ? '🛡️ Provision pannes/risques : 10% activée' : '🛡️ Provision pannes/risques : non activée' });
        send({ type: 'etape', message: `📊 Calcul du coût de revient unitaire...` });
        send({ type: 'etape', message: `💰 Application de la marge : ${margeVendeur}%` });

        const resultat = await construireCalcul({
            source: 'ia',
            article,
            quantite,
            paysAchat,
            paysVendeur,
            paysVente,
            vendeurDirect,
            deviseAchat,
            montantMarchandiseSource,
            margeVendeur,
            transportPct,
            dedouanementPct,
            taxePct,
            produitExonere,
            provisionRisque,
            puMin:       parseFloat(estimation.prix_unitaire_min) || puMoyen,
            puMax:       parseFloat(estimation.prix_unitaire_max) || puMoyen,
            puMoyen,
            description: estimation.description || article,
            fabricants:  estimation.fabricants  || [],
            conseils:    estimation.conseils    || ''
        });

        send({ type: 'resultat', data: resultat });
        send({ type: 'etape',   message: '🤖 Génération du rapport IA...' });

        await streamerRapport(send, resultat);

        send({ type: 'done' });
        res.end();

    } catch (error) {
        console.error('❌ Erreur calcul IA:', error.message);
        res.write(`data: ${JSON.stringify({ type: 'error', message: error.message })}\n\n`);
        res.end();
    }
}

// ══════════════════════════════════════════════════════
// MODE MANUEL
// ══════════════════════════════════════════════════════
async function calculerPrixManuel(req, res) {
    try {
        const {
            article,
            quantite                = 1,
            paysAchat               = 'Chine',
            paysVendeur,
            paysVente,
            vendeurDirect           = false,
            margeVendeur            = 0,
            transportPct            = 0,
            dedouanementPct         = 0,
            taxePct                 = 0,
            produitExonere          = false,
            provisionRisque         = false,
            montantMarchandiseTotal,
            deviseManuel            = 'CNY'
        } = req.body;

        if (!article || !montantMarchandiseTotal || !paysVente) {
            return res.status(400).json({
                success: false,
                message: 'Article, montant total et pays vente sont obligatoires.'
            });
        }

        res.setHeader('Content-Type',                'text/event-stream');
        res.setHeader('Cache-Control',               'no-cache');
        res.setHeader('Connection',                  'keep-alive');
        res.setHeader('Access-Control-Allow-Origin', '*');

        const send = (obj) => res.write(`data: ${JSON.stringify(obj)}\n\n`);

        const qt            = parseInt(quantite)                   || 1;
        const montantSource = parseFloat(montantMarchandiseTotal)  || 0;
        const pu            = montantSource / qt;

        send({ type: 'etape', message: `✍️ Montant total marchandise : ${montantSource} ${deviseManuel}` });
        send({ type: 'etape', message: `🔢 Quantité : ${qt} u → Prix unitaire : ${round(pu)} ${deviseManuel}` });
        send({ type: 'etape', message: `🚚 Transport : ${transportPct}%` });
        send({ type: 'etape', message: `📄 Dédouanement : ${dedouanementPct}%` });
        send({ type: 'etape', message: produitExonere ? '✅ Produit exonéré de taxes' : `🏛️ Taxes : ${taxePct}%` });
        send({ type: 'etape', message: provisionRisque ? '🛡️ Provision pannes/risques : 10% activée' : '🛡️ Provision pannes/risques : non activée' });
        send({ type: 'etape', message: `📊 Calcul du coût de revient unitaire...` });
        send({ type: 'etape', message: `💰 Application de la marge : ${margeVendeur}%` });

        const resultat = await construireCalcul({
            source: 'manuel',
            article,
            quantite,
            paysAchat,
            paysVendeur,
            paysVente,
            vendeurDirect,
            deviseAchat: deviseManuel,
            montantMarchandiseSource: montantSource,
            margeVendeur,
            transportPct,
            dedouanementPct,
            taxePct,
            produitExonere,
            provisionRisque,
            puMin:       pu,
            puMax:       pu,
            puMoyen:     pu,
            description: article,
            fabricants:  [],
            conseils:    ''
        });

        send({ type: 'resultat', data: resultat });
        send({ type: 'etape',   message: '🤖 Génération du rapport IA...' });

        await streamerRapport(send, resultat);

        send({ type: 'done' });
        res.end();

    } catch (error) {
        console.error('❌ Erreur calcul manuel:', error.message);
        res.write(`data: ${JSON.stringify({ type: 'error', message: error.message })}\n\n`);
        res.end();
    }
}

async function getHistoriqueCalculs(req, res) {
    try {
        const [rows] = await pool.execute(
            'SELECT * FROM calculs_commerciaux ORDER BY created_at DESC LIMIT 50'
        );
        res.json({ success: true, data: rows });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
}

async function updateTauxChange(req, res) {
    try {
        const { devise_source, devise_cible, taux } = req.body;
        await pool.execute(
            `UPDATE taux_change SET taux = ?, date_mise_a_jour = CURDATE()
             WHERE devise_source = ? AND devise_cible = ?`,
            [taux, devise_source, devise_cible]
        );
        res.json({ success: true, message: 'Taux mis à jour' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
}

module.exports = {
    calculerPrixCommercial,
    calculerPrixManuel,
    getHistoriqueCalculs,
    updateTauxChange
};