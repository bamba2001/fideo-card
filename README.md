# Fidéo Card

Plateforme de fidélité digitale pour les commerces de proximité au Sénégal.
Site vitrine, espace commerçant, espace client (PWA) et back-office admin dans une seule application Next.js.

## Lancer le projet

```bash
npm install
npm run dev
```

Ouvrir [http://localhost:3000](http://localhost:3000).

La base de données locale (SQLite, fichier `data/fideo.db`) est créée et remplie automatiquement avec des données de démonstration au premier lancement. Pour repartir de zéro : supprimer le dossier `data` puis relancer.

```bash
npm run build   # build de production
npm run lint    # ESLint
```

## Comptes de démonstration

| Rôle | Accès | Identifiants |
| --- | --- | --- |
| Commerçant (Salon Awa Coiffure, plan Pro) | `/connexion` | `+221 77 123 45 67` — code affiché à l'écran en mode démo |
| Employé (scanner) | `/connexion` onglet Employé | `+221 77 123 45 68` — PIN `2345` |
| Admin Fidéo | `/admin/connexion` | `+221 77 000 00 01` — code affiché à l'écran |
| Client (Awa) | `/c/salon-awa-coiffure` | `+221 77 000 01 01` (ou n'importe quel numéro pour un nouvel inscrit) |

Autres commerces de démo : Chez Fatou Restaurant (Starter), Pâtisserie Douceur (Gratuit, points), Barber King (Starter, Thiès).

## Ce qui est en place

- **Site vitrine** (`/`) : sections de la maquette, formulaire de pré-inscription enregistré en base, liens vers l'inscription, la connexion, les bons plans et les cartes clients.
- **Inscription commerçant** (`/inscription`) : crée le commerce, le propriétaire, la boutique et une carte modèle selon le métier.
- **Connexion** (`/connexion`) : OTP par WhatsApp (ou PIN pour les employés). Sessions signées par cookie HttpOnly.
- **Espace commerçant** (`/app`) :
  - Tableau de bord : passages du jour, clients actifs, nouveaux, taux de retour, récompenses, CA, clients à relancer, graphique 7 jours, récapitulatif hebdomadaire.
  - Scanner : saisie du numéro ou scan caméra du QR dynamique, montant pour les points, validation idempotente, annulation pendant 10 min avec motif, remise de récompense.
  - Clients : recherche, segments (VIP, nouveaux, à risque, proches d'une récompense, anniversaires), fiche client avec historique, export CSV (Starter+).
  - Ma carte : assistant avec aperçu en direct (tampons ou points, récompenses, couleurs, conditions, plafond), offres affichées aux clients, roue gagnante.
  - Messages : campagnes WhatsApp/SMS/PWA, calendrier culturel (Tabaski, Korité, Magal, Gamou, rentrée, fêtes, Saint-Valentin, fête des mères), relances automatiques (inactifs, anniversaires, récompenses prêtes), journal des messages.
  - Kit & QR : QR code permanent, supports imprimables (affiche A4, chevalet, autocollant, story Instagram) et message WhatsApp prêt à copier.
  - Équipe : employés avec PIN (Pro), boutiques multiples (Pro), journal d'audit.
  - Abonnement : plans Gratuit / Starter 5 000 / Pro 12 000 FCFA, paiement Wave ou Orange Money, historique.
- **Espace client** (`/c/[slug]` puis `/mes-cartes`) : inscription en 2 étapes avec OTP et consentement, cartes en tampons ou points, récompenses, offres, QR dynamique (change chaque minute), parrainage, roue gagnante, désinscription, PWA (manifest + service worker hors-ligne).
- **Annuaire** (`/bons-plans`) : commerces et récompenses par quartier.
- **Back-office** (`/admin`) : commerces, plans, suspension, pré-inscriptions, journal des messages.

## Ce qui est simulé (et comment le brancher)

- **WhatsApp** : sans identifiants, les messages sont enregistrés avec le statut « simulé » et les codes OTP s'affichent à l'écran. Renseigner `WHATSAPP_TOKEN` et `WHATSAPP_PHONE_NUMBER_ID` dans `.env.local` pour un envoi réel via WhatsApp Business Cloud API (les modèles doivent être approuvés par Meta).
- **Paiements Wave / Orange Money** : le parcours (référence, confirmation, webhook `/api/payments/webhook`) est fonctionnel en mode démo. Brancher l'API marchande ou un agrégateur pour encaisser réellement.
- **Non implémenté (dépend de partenaires ou de la V3)** : USSD, assistant vocal WhatsApp, conseiller IA, points automatiques via Wave/Orange Money, cartes cadeaux et cadeaux diaspora, Fidéo Club de quartier, boutique WhatsApp, Apple/Google Wallet.

## Variables d'environnement

Voir `.env.example`. Ne jamais commiter `.env.local`.

## Choix techniques

- Next.js 16 (App Router, Turbopack), TypeScript strict, Tailwind CSS v4, police Poppins.
- Base de données : SQLite via `node:sqlite` (aucune dépendance native, fichier local `data/fideo.db`), schéma et données de démo dans `src/lib/db.ts` et `src/lib/seed.ts`. Pour passer sur PostgreSQL en production, reprendre le schéma (tables `merchants`, `memberships`, `visits`, etc.) et la couche `src/lib/db.ts`.
- Règles de fidélité isolées et pures dans `src/lib/loyalty.ts` (tampons, points, paliers, plafonds, récompenses).
- QR codes générés avec `qrcode`. Scan caméra via `BarcodeDetector` (Chromium), avec repli sur la saisie du numéro.
