# Saison 2 — plan validé

**Lancée le 16 décembre 2026 (temps 1 du lancement) :** les 36 cartes (`src/content/cardsSaison2.ts`),
l'album par saison, le classement Saison 2 et « Qui l'a ? » (`supabase/maj-saison2.sql`), l'écran
d'annonce (`src/components/LancementSaison2.tsx`). **Ulysscoins + Marché des transferts lancés le 16 décembre 2026** (`supabase/maj-marche.sql`,
`src/pages/Marche.tsx`). Reste à faire : les défis. Les maquettes ont été faites le 6 décembre 2026.

## Principes

- 36 cartes, comme la Saison 1. La Saison 1 reste dans l'album.
- Tout le monde repart à zéro sur la Saison 2.
- Chaque thème compte 6 cartes : 2 communes, 1 peu commune, 1 rare, 1 épique, **1 légendaire**.
- Une série spéciale de 5 légendaires (comme les LSR) débloque une carte Ulysse.
- Les textes de chaque carte seront écrits à partir de **vraies sources vérifiées**
  (Légifrance, INRS, Assurance maladie-Risques professionnels…) avant le lancement. Les articles
  cités ci-dessous ont été notés de mémoire : chacun doit être revérifié.

## Les cartes

### 🎓 Formations & habilitations (couleur #0E7490)
| Rareté | Carte | Source à vérifier |
|---|---|---|
| Commune | Accueil sécurité du nouvel arrivant | Code du travail L4141-2 |
| Commune | L'autorisation de conduite | Code du travail R4323-55, R4323-56 |
| Peu commune | Habilitation électrique H0B0 | Code du travail R4544-9, NF C18-510 |
| Rare | SST : le recyclage tous les 24 mois | INRS, référentiel SST |
| Épique | Formation travail en hauteur | Code du travail R4323-58 et suivants |
| **Légendaire** | **CACES R489 : chariot élévateur** (cat. 3, valable 5 ans) | Recommandation R489, INRS |

### ♻️ Environnement & tri des déchets (couleur #3F8F3A)
| Rareté | Carte | Source à vérifier |
|---|---|---|
| Commune | Le bac carton & papier | Décret 2016-288 (« 5 flux ») |
| Commune | La benne bois (palettes) | Décret 2016-288 |
| Peu commune | Les 5 flux du tri + biodéchets | Décret 2016-288, loi AGEC |
| Rare | Les déchets dangereux | Code de l'environnement R541-8 |
| Épique | Le bac de rétention (100 % du plus grand récipient ou 50 % du total) | Arrêté du 2 février 1998 |
| **Légendaire** | **Responsable jusqu'au bout** (le producteur répond de son déchet) | Code de l'environnement L541-2 |

### 🚗 Sécurité routière (couleur #C2410C)
| Rareté | Carte | Source à vérifier |
|---|---|---|
| Commune | La ceinture, à chaque trajet | Code de la route R412-1 |
| Commune | Le téléphone au volant | Code de la route R412-6-1 |
| Peu commune | Les 2 secondes de distance | Code de la route R412-12 |
| Rare | Fatigue : une pause toutes les 2 heures | Sécurité routière, INRS |
| Épique | Alcool et stupéfiants au volant | Code de la route R234-1 |
| **Légendaire** | **Le risque routier, 1ʳᵉ cause de mortalité au travail** | INRS, dossier Risque routier |

### 🧠 Santé mentale & RPS (couleur #BE185D)
| Rareté | Carte | Source à vérifier |
|---|---|---|
| Commune | Le stress, c'est quoi ? | ANI stress au travail (2008) |
| Commune | Le droit à la déconnexion | Code du travail L2242-17 |
| Peu commune | Les 6 familles de risques psychosociaux | Rapport Gollac (2011), INRS |
| Rare | Le harcèlement moral | Code du travail L1152-1 |
| Épique | Agissements sexistes et harcèlement sexuel | Code du travail L1142-2-1, L1153-1 |
| **Légendaire** | **Santé physique ET mentale** (obligation de l'employeur) | Code du travail L4121-1 |

### 🤝 Entreprises extérieures (couleur #4338CA)
| Rareté | Carte | Source à vérifier |
|---|---|---|
| Commune | L'accueil sécurité des intervenants | Code du travail R4512-15 |
| Commune | La zone d'intervention délimitée et balisée | Code du travail R4512-6 |
| Peu commune | L'ICP, inspection commune préalable | Code du travail R4512-2 |
| Rare | Le permis de feu | INRS |
| Épique | Le protocole de sécurité chargement / déchargement | Code du travail R4515-4 et suivants |
| **Légendaire** | **Le PDP, plan de prévention** (écrit si > 400 h/an ou travaux dangereux) | Code du travail R4512-6, R4512-7 |

### ⭐ Série spéciale « Les Normes de la Team » (5 légendaires, couleur #0F766E)
ISO 9001 (qualité) · ISO 14001 (environnement) · ISO 45001 (santé et sécurité au travail) ·
ISO 50001 (énergie) · MASE.

### 👑 Carte à débloquer
« Ulysse, Capitaine de la Team » (ou « Ulysse, Auditeur en chef »), quand on a les 5 normes.

Pictogrammes envisagés : Forklift, Zap, Droplets, Recycle, Smartphone, Car, BellOff, Brain,
Handshake, FileSignature, ShieldCheck, Award. Des illustrations peuvent remplacer les
pictogrammes plus tard.

## Les nouveautés qui accompagnent la Saison 2

### Monnaie : les **Ulysscoins** 🪙
- Pièce d'or à l'effigie d'Ulysse, sans aucune valeur réelle.
- Prime de bienvenue au lancement : 20 pour tous + 2 par pack déjà ouvert + 5 par case du
  calendrier réussie (≈ 55 en moyenne).
- Gains : pack du jour +10, case du calendrier réussie +15, défis, ventes.
- Idée gardée en réserve : la « Banque Ulysse » rachète les doublons à bas prix
  (commune 2, peu commune 5, rare 10, épique 20, légendaire 40).

### Marché des transferts
- On ne vend que ses **doublons** (on garde toujours un exemplaire).
- Valeur marchande fixée par rareté : commune 10, peu commune 20, rare 40, épique 80,
  légendaire 200. Le vendeur peut **seulement baisser** le prix.
- Le vendeur est visible (prénom + initiale). Filtre « ✨ Il me manque ».
- La carte et la monnaie changent de main en même temps (transaction côté serveur).
- On peut retirer une carte tant qu'elle n'est pas vendue.
- Les échanges physiques entre collègues restent (bouton « Proposer un échange »).

### « Qui l'a ? »
- Sur une carte manquante : la liste des collègues qui l'ont **en double** (prénom + initiale,
  nombre d'exemplaires, « aussi en vente »). **Pas de secteur affiché.**
- Ceux qui masquent leur nom (réglage du classement) n'apparaissent pas.
- Uniquement pour la Saison 2 (pas pour la Saison 1).

### Défis Ulysse (type SBC)
- On remet des **doublons** sur un thème sécurité, contre des Ulysscoins ou un pack bonus.
- Nouveaux défis chaque lundi, plus un défi spécial ponctuel.
- Exemples Saison 2 : « Bien formé, bien protégé » (3 cartes Formation dont 1 rare, 60),
  « Le tri, c'est la vie » (3 cartes Environnement, 45), « Prends la route du bon côté »
  (1 commune, 1 peu commune, 1 rare de la Route, 70 + 1 pack).
- Les doublons se placent tout seuls ; s'il en manque un, l'appli montre qui l'a et où l'acheter.

### Tutoriel à l'ouverture (images à faire défiler)
1. La Saison 2 est ouverte · 2. Les Ulysscoins · 3. Le marché : vendre · 4. Le marché : acheter ·
5. « Qui l'a ? » · 6. Les défis : le principe · 7. Les défis : valider · 8. Les échanges en vrai
continuent. Chaque image : un titre, une mini-illustration, 3 étapes numérotées.

## Lancement conseillé : en 3 temps
1. **Saison 2 + « Qui l'a ? »** (tutoriel de 2 images).
2. **Une semaine plus tard : Ulysscoins + marché** (tutoriel de 3 images).
3. **Ensuite : Défis Ulysse** (tutoriel de 2 images).

Trop de nouveautés d'un coup risquent de perdre les joueurs occasionnels ; étaler donne trois
temps forts au lieu d'un.

## Sondage « Saison 2 des cartes ? »
Le code existe (`src/components/SondageSaison2.tsx`, `supabase/maj-sondage-saison2.sql`) :
écran plein à l'ouverture, 2 réponses (« 🚀 Saison 2, on fonce ! » avec la pastille
« Arrivé(e) plus tard ? Tout le monde repart de zéro, à égalité ! », et « 🧩 Pas si vite, je
finis mon album d'abord ! » avec la progression), résultats en direct, pack bonus pour avoir
voté, carte sur l'accueil.

**Désactivé le 6 décembre 2026** (il ne s'est jamais ouvert). À relancer une semaine avant le
vrai lancement de la Saison 2 :
1. `src/domain/sondage.ts` : `SONDAGE_ACTIF = true` et nouvelles dates (DEBUT_VOTE, FIN_VOTE,
   FIN_AFFICHAGE) ;
2. fonction serveur `sondage_voter` : remettre la fenêtre de vote aux nouvelles dates
   (aujourd'hui elle refuse tous les votes) ;
3. texte de la réponse « Saison 2 » : mettre la vraie date de lancement ;
4. vérifier que la table `sondage_votes` est vide (aucun vote n'a eu lieu).
