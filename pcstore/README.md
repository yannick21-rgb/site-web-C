# PCStore — Site intégré catalogue + back-office stock

Site de vente d'ordinateurs portables à Cotonou (Bénin) : catalogue public, fiches produits, moteur de recommandation, et back-office de gestion des produits et du stock (entrées/sorties, ajustements, seuils, alertes, tableau de bord, utilisateurs et rôles).

La réservation en ligne a été retirée : la commande se fait en boutique, avec paiement sur place au retrait. Le back-office garde un suivi des réservations ; confirmer une réservation décrémente le stock et écrit un mouvement de sortie.

Les maquettes HTML du design system sont dans le dossier parent (`maquette-*.html`).
Les documents commerciales (devis/facture) sont dans `../Documents/`.

## Démarrage rapide

```bash
npm install
cp .env.example .env   # puis éditer les valeurs
npm run db:push        # crée la base SQLite + le client
npm run db:seed        # 6 produits (aucun admin sans ADMIN_SEED_PASSWORD)
npm run admin:create   # crée l'admin à partir de ADMIN_CREATE_EMAIL / ADMIN_CREATE_PASSWORD
npm run dev
```

## Compte administrateur

**Aucun identifiant par défaut n'est embarqué dans le code.** L'admin est créé
explicitement à partir de l'environnement :

```bash
ADMIN_CREATE_EMAIL="toi@exemple.com" ADMIN_CREATE_PASSWORD="un-mot-de-passe-long" \
  npm run admin:create
```

Puis connecte-toi sur `/admin/login` avec ces identifiants, et retire
`ADMIN_CREATE_PASSWORD` de l'environnement.

> Le mot de passe doit faire au moins 8 caractères. Il est stocké haché (bcrypt),
> jamais en clair.

## Variables d'environnement

| Variable | Rôle |
|----------|------|
| `DATABASE_URL` | `file:./dev.db` en local, PostgreSQL sur Vercel |
| `AUTH_SECRET` | **Secret HMAC des sessions admin — obligatoire.** Sans lui, aucune session n'est valide. ≥ 32 caractères. |
| `NEXT_PUBLIC_SITE_URL` | URL publique du site (canonical, sitemap, robots, JSON-LD) |
| `ADMIN_CREATE_EMAIL` / `ADMIN_CREATE_PASSWORD` | Identifiants pour `npm run admin:create` |
| `ADMIN_SEED_PASSWORD` | Mot de passe de l'admin créé par `npm run db:seed` (optionnel) |
| `ADMIN_NOTIF_EMAIL` | Email de l'admin pour les notifications |
| `EMAIL_FROM` | Expéditeur des emails (domaine validé Resend en prod) |
| `RESEND_API_KEY` | Clé API Resend. Absente → notifications en mode log (dev) |

> Génère `AUTH_SECRET` avec : `openssl rand -base64 32`

## Rôles et règles métier

- **ADMIN** : tout (produits, stock, réservations, utilisateurs).
- **GERANT** : produits + stock.
- **EMPLOYE** : mouvements de stock uniquement.
- Un mouvement met à jour le stock et écrit une ligne d'historique dans la même transaction.
- Une sortie est refusée si elle rend le stock négatif.
- Un produit avec un historique de stock ne peut pas être supprimé (archiver/ajuster plutôt).
- Pas de réservation publique et pas de paiement en ligne : la commande se fait en boutique.
- Le back-office est protégé : les URL directes et les API vérifient la session et le rôle.

## Structure

```
app/
  page.tsx                    Accueil (hero + avantages + aperçu catalogue)
  catalogue/                  Liste filtrable + JSON-LD CollectionPage/ItemList
  produits/[id]/              Fiche produit + JSON-LD Product/BreadcrumbList
  admin/                      Login + dashboard + produits + stock + alertes + utilisateurs (protégé, noindex)
  api/                        produits, stock, réservations [id], utilisateurs, auth (login/logout)
  sitemap.ts                  Pages publiques + produits
  robots.ts                    Autorise le public, bloque /admin et /api
components/                   Header, Footer, ProductCard, Gallery, forms...
lib/
  site.ts                     Nom, URL, description, mots-clés, coordonnées
  auth.ts                     Sessions HMAC (cookie signé)
  db.ts                       Client Prisma
  stock.ts                    Application transactionnelle des mouvements
prisma/
  schema.prisma               Product, StockMovement, Reservation, AdminUser
  seed.ts                     Données de démo
public/
  og-cover.png                Image Open Graph 1200x630
```

## Référencement (SEO)

Le site est préparé pour être indexé :

- Balises meta par page : titre, description, canonical, Open Graph, Twitter.
- Image sociale `public/og-cover.png` (1200x630) utilisée sur l'accueil et le catalogue ; les fiches produits utilisent l'image du produit, avec le cover comme repli.
- Données structurées Schema.org :
  - `Organization` + `WebSite` dans le layout ;
  - `Store` sur la page d'accueil ;
  - `Product` + `Offer` + `BreadcrumbList` sur chaque fiche produit ;
  - `CollectionPage` + `ItemList` sur le catalogue.
- `app/sitemap.ts` génère les pages publiques et les fiches produits, sans `/admin`, `/api` ni `/reserver`.
- `app/robots.ts` autorise le public, bloque `/admin` et `/api`, et référence le sitemap.

Pour l'indexation réelle :

1. Déployer le site en HTTPS sur une URL publique et définir `NEXT_PUBLIC_SITE_URL`.
2. Vérifier `https://domain/robots.txt` et `https://domain/sitemap.xml`.
3. Ajouter la propriété dans **Google Search Console** et **Bing Webmaster Tools**.
4. Soumettre le sitemap et demander l'indexation des pages principales.
5. Contrôler les erreurs d'indexation, les balises manquantes et les résultats enrichis.

Les balises et fichiers sont prêts ; l'indexation effective dépend du déploiement public et de la validation des propriétés.

## Moteur de recommandation

Score par règles, sans IA : adéquation usage (62 pts), adéquation budget (23 pts), bonus
priorités (15 pts max). Explications générées par templates, affichées sur chaque résultat.

## Notifications

Notifications internes par email, envoyées après la validation de la transaction (jamais pendant) :

- **Nouvelle réservation** créée depuis le back-office (`/admin/reservations`) **ou depuis le formulaire public d'une fiche produit** → email à toute l'équipe (ADMIN + GERANT).
- **Alerte stock** quand un mouvement fait passer un produit à ou sous son seuil (`stockMin`) → email à l'équipe. Pas de nouveau mail si le produit est déjà sous le seuil ; une remontée au-dessus du seuil réarme l'alerte.
- **Compte ouvert** → email au nouveau compte (identifiant + mot de passe temporaire) et email à la personne qui a créé le compte.
- Confirmer une réservation décrémente le stock par le même chemin, donc elle peut déclencher l'alerte si le seuil est franchi.

Destinataires : tous les comptes de rôle ADMIN ou GERANT, plus `ADMIN_NOTIF_EMAIL` si défini (dédoublonné).

Pas de notification client pour l'instant : un client n'a que nom et téléphone, pas d'email.

Sans `RESEND_API_KEY`, les notifications sont écrites dans la console du serveur (`[MAIL:LOG]`) : c'est le mode démo. Pour de l'email réel, renseigner `RESEND_API_KEY` (Resend) et redémarrer le serveur.

## Journal de stock, motifs et archivage

Chaque mouvement porte un motif : Réception, Vente, Retour client, Casse / perte, Ajustement, Inventaire, Annulation, Autre.

- **Annuler un mouvement** (ADMIN/GERANT) ajoute un mouvement inverse motif « Annulation ». L'original n'est ni modifié ni supprimé : il est marqué « Annulé par… ». L'historique reste complet et traçable.
- **Journal filtré et paginé** : par produit, type, motif et période, 50 lignes par page. L'export CSV reprend les mêmes filtres.
- **Export CSV du stock** : tous les produits (y compris archivés), avec leur seuil, leur statut et le nombre de mouvements.
- **Archivage d'un produit** : il sort du catalogue public, de l'accueil, du sitemap et des alertes, mais reste visible et modifiable dans le back-office avec son historique. La suppression définitive reste réservée aux produits sans aucun mouvement.
- Motifs posés automatiquement : stock initial = Inventaire, ajustement depuis la fiche produit = Ajustement, confirmation de réservation = Vente.

## Déploiement Vercel

Le provider Prisma est **détecté automatiquement** d'après `DATABASE_URL` (via
`scripts/prepare-prisma.ts`, exécuté au `postinstall` et avant chaque commande Prisma/build) :
- `file:...` → SQLite (dev local)
- `postgres://` ou `postgresql://` → PostgreSQL (prod)

1. Créer une base **PostgreSQL** (Vercel Postgres ou Neon) → copier l'URL dans `DATABASE_URL`.
2. Configurer dans le dashboard Vercel :
   - `DATABASE_URL` (PostgreSQL)
   - `AUTH_SECRET` (secret aléatoire long)
   - `NEXT_PUBLIC_SITE_URL` (URL publique HTTPS)
   - `RESEND_API_KEY` + `EMAIL_FROM` + `ADMIN_NOTIF_EMAIL`
3. **Import du repo sur Vercel** : le build command par défaut (`next build`) suffit — le
   `postinstall` sélectionne le provider PostgreSQL et génère le client Prisma. Vercel
   gère le cache seul.
4. Initialiser la base de prod (migration + données) :
   ```bash
   DATABASE_URL="postgresql://…" npm run db:deploy   # schéma + seed (produits)
   ```
   puis créer l'admin avec un mot de passe **fourni à l'exécution** :
   ```bash
   DATABASE_URL="postgresql://…" \
     ADMIN_CREATE_EMAIL="toi@exemple.com" ADMIN_CREATE_PASSWORD="…" \
     npm run admin:create
   ```
   Ne laisse jamais `ADMIN_CREATE_PASSWORD` dans le dépôt.
5. Pousser la branche `main` → Vercel redéploie automatiquement.

> Note : `prisma db push` côté prod sans pré-migration est volontaire (pas encore de
> système de migrations versionnées) ; les données ne sont pas recréées à chaque
> déploiement puisque `db:deploy`/`admin:create` ne sont pas appelés par le build.

## Documents commerciales

- `../Documents/Devis_Site_Integre_CAPIE_2026-12-25.pdf` — devis DV-2026-SOVECOM-02, 200 000 FCFA.
- `../Documents/Facture_CAPIE_GROUP_2026-12-25-02.pdf` — facture FAC-2026-12-25-02, 200 000 FCFA.
- L'ancienne facture FAC-2026-12-25-01 (site + mobile) est archivée et remplacée.

## Améliorations site public (27/12/2026)

- Cartes produit : photo réelle si le produit en a une, sinon initiales ; badge « Neuf » ; stock nuancé (« Plus que 2 », « 3 en stock », « Rupture ») ; specs CPU / RAM / stockage.
- Fiche produit : CTA principal « Réserver par WhatsApp » avec message pré-rempli (modèle, prix, stock) et « Voir le catalogue » en secondaire ; bloc dispo/paiement/retrait sous le prix ; suppression des valeurs de specs inventées (audio/webcam).
- Accueil : les témoignages génériques ont été remplacés par un bloc de confiance (machines testées, garantie 12 mois, retrait/paiement en boutique).
- Le header ne comporte plus de bouton WhatsApp ni de lien Accueil/Catalogue (logo + thème seulement) ; le contact passe par les bulles flottantes et par les fiches produits.
- Catalogue (P1) : recherche, marque, RAM, stockage, « en stock uniquement » et tri (prix/nom/stock), avec compteur et réinitialisation.
- Fiche produit (P1) : formulaire de réservation public (nom, téléphone, commentaire) qui crée la réservation et notifie l'équipe ; un produit en rupture bloque la réservation.
- Deux bulles flottantes : assistant (52/56 px, dégradé vert/violet, panneau carte de 380 px en 3 étapes) et WhatsApp (52/56 px vert, lien wa.me pré-rempli). La page /questionnaire reste retirée.
- Accueil allégé : suppression des bandes « points forts » et « statistiques », de la boîte CTA en double et des faux scores ; hero, catalogue et confiance compactés, footer resserré.
- Quand des photos seront ajoutées (back-office ou dépôt de fichiers), les cartes et la galerie les affichent automatiquement.

## Note schéma Prisma

Les sources de schéma sont `prisma/schema.sqlite.prisma` et `prisma/schema.postgresql.prisma`.
`prisma/schema.prisma` est copié par `scripts/prepare-prisma.ts` selon `DATABASE_URL` :
ne pas éditer uniquement `schema.prisma`, sinon le prochain build ou `npm run dev`
écrase les changements.