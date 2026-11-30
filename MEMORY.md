# Mnemo — Mémoire projet pour Claude Code

> Fichier de référence persistant. À lire en début de session. Dernière mise à jour : novembre 2026 (Mnemo 2).

## Utilisateur et produit

**Lucas Ridolfi**, basé à Dubaï, développe Mnemo seul (pas de co-fondateur technique) et s'appuie sur l'IA pour le code.

**Mnemo** : CRM de *mémoire relationnelle* pour dealmakers, M&A advisors, private bankers, family offices et C-levels du MENA. Chaque rencontre, réunion ou appel devient une intelligence actionnable par contact.

- Tagline : *The West built CRMs for inboxes. In MENA, deals are closed with a handshake and a voice note.*
- ICP : 5–20 ans d'expérience, deals $500K–$10M, 15–40 meetings/mois, +100 contacts, EN/FR/AR.
- Prix cible : Solo $149/mois, Team $399/mois (3 users), Enterprise sur devis.
- Insight clé (Jonathan, 14/03/2026) : la valeur est dans l'agrégation de *tous* les points de contact en une fiche unifiée.

## Dépôt et déploiement

- Repo : `lucasridolfi-boop/mnemo-crm-` (tiret final). Production : **https://mnemo-crm.netlify.app** (projet Netlify `mnemo-crm`, auto-deploy depuis `main`).
- Autres projets Netlify : `mnemodeals` (déploie le même dépôt, doublon) ; `crmlucasridolfi` = ancien dépôt manuel de mars 2026 (« NexusCRM v2 »), **jamais mis à jour — ne pas l'utiliser**.
- Branche de travail cloud : `main-hd09fy`. **Mnemo 2 n'est en production qu'après fusion dans `main`.**
- Variables Netlify (côté serveur) : `OPENAI_API_KEY` (Whisper), `ANTHROPIC_API_KEY` (Claude), `MNEMO_ACCESS_CODE` (code d'accès aux fonctions, à saisir aussi dans Settings de l'app).

| Fichier | Rôle |
|---|---|
| `index.html` | **Mnemo 2** — l'application actuelle (fichier unique, ~1 200 lignes) |
| `classic.html` | Ancienne version (6 500 lignes) conservée : intégrations Teams/Outlook/Gmail/Zoom/etc. Partage les mêmes données |
| `netlify/functions/whisper.js` | Proxy Whisper (JSON `{audioBase64, mimeType, language}`) |
| `netlify/functions/claude.js` | Proxy Anthropic Messages API (`model`, `messages`, `system`, `max_tokens` ≤ 4096 uniquement) |
| `supabase/schema.sql` | Schéma de synchronisation (table `mnemo_items` + RLS), à exécuter une fois dans Supabase |
| `mobile/` | Application iOS et Android (Capacitor 8) : coquille native autour de `index.html` |
| `.github/workflows/android.yml` | Compile l'APK Android de test à chaque changement |
| `manifest.webmanifest`, `icon.svg` | Installation PWA |

## Mnemo 2 — architecture (`index.html`)

Design : sobre, type Apple — clair par défaut (suit le système, sombre disponible), une seule couleur d'accent, police système/Inter, navigation givrée, feuilles modales.

Quatre vues + actions globales :
- **Today** — chiffres clés, relances dues, relations qui s'éteignent (brouillon de message IA), mémoire récente.
- **People** — liste triée par force de relation ; fiche en une seule page : force/cercle, brief IA, À propos, relances, mémoire (timeline unifiée), cercle, question IA.
- **Network** — carte des relations sur canvas : vous au centre, 3 anneaux (Inner ≥ 60, Active ≥ 30, Outer) selon la force, champ LinkedIn à l'extérieur, un secteur par société. Panneau : place dans le cercle, rang, chemin d'introduction (« warm path »), collègues.
- **Deals** — kanban 6 étapes, glisser-déposer.
- **Capture** (bouton global) — Vocal (MediaRecorder → Whisper → Claude → validation), Note, Contact.
- **⌘K / Ctrl K** — recherche contacts + mémoire + LinkedIn, actions, « Ask Mnemo » (IA sur tout le corpus).
- **Settings** — thème, langue EN/FR/AR (RTL), devise, clé Anthropic perso optionnelle, sauvegarde JSON, CSV, import LinkedIn.

### LinkedIn
LinkedIn n'offre **aucune API** pour lire les relations d'un membre. La voie officielle : export « Get a copy of your data » → `Connections.csv`, importé dans l'app (rien ne quitte l'appareil). L'export ne contient pas les relations mutuelles : les liens de la carte viennent de la société commune et du champ « Présenté par » (`introBy`).

### Données (localStorage, clés partagées avec `classic.html`)
- `ncrm3_clients` : `[{id, firstname, name, role, company, email, phone, linkedin, location, context, project, target, followon, status, tags, introBy, brief:{text,at}, sample, ints:[{id,title,date,src,tr,sum,dur}], tasks:[{id,title,due,pri,done}], meetings:[…legacy]}]`
- `ncrm3_deals` : `[{id,title,contactId,contactName,value,stage,closeDate,notes}]` — étapes `lead|qualified|proposal|negotiation|won|lost`
- `mnemo_li` : `[{f,l,url,email,co,pos,on}]` (relations LinkedIn)
- `ncrm3_cfg` : `{lang, cur, ak, …}` ; `ncrm3_theme` : `auto|light|dark`
- Premier lancement sans données : jeu d'exemple (`sample:true`), supprimable via « Start fresh ».

### Force de relation (0–100)
`55·e^(−jours/45)` (récence) + `min(30, 9·log2(1+échanges))` (fréquence) + 8 si deal ouvert + jusqu'à 7 (relances/projet).

### Règles de code Mnemo 2
- Actions : `data-a="nom"` → `A['nom'](el)` (délégation). Saisie : `data-i` → `I[…]`. Entrée : `data-enter`.
- Textes : `t('English string')` — l'anglais est la clé ; ajouter FR **et** AR dans `L`.
- Toujours `esc()` pour tout contenu inséré en HTML ; `safeUrl()` pour les liens.
- Après toute mutation : `save()` puis `render()`.
- Modèles IA dans la constante `MODEL` ; appels via `ai()` (proxy Netlify par défaut).
- Valider après modification : extraire le `<script>` final et `new Function(js)`, puis test navigateur (Playwright).

## Sécurité des fonctions Netlify

Chaque fonction (`guard()` dupliqué dans les deux fichiers, volontairement sans module partagé) :
1. refuse tout appel dont l'en-tête `Origin` n'est pas le site lui-même (hôte de la requête, `URL`/`DEPLOY_PRIME_URL` Netlify, ou `localhost`) — plus aucun en-tête CORS ;
2. si `MNEMO_ACCESS_CODE` est défini, exige l'en-tête `X-Mnemo-Code` identique (comparaison à temps constant), sinon `401 {error:{code:'access_code'}}` ;
3. `claude.js` ne transmet qu'une liste blanche de champs et plafonne `max_tokens` ; `whisper.js` valide type MIME et langue.

La vérification d'origine seule arrête les autres sites web, pas un script qui falsifie l'en-tête : c'est le code d'accès qui protège réellement les clés. Les deux apps envoient `cfg.code` (clé `code` de `ncrm3_cfg`).

## Application mobile (`mobile/`)

- **Un seul code** : l'app embarque `../index.html` tel quel. `npm run build` le copie dans `mobile/www/` (non versionné), `npx cap sync` le pousse dans `android/` et `ios/`. Ne jamais modifier `www/` ni les copies `public/`.
- Identifiant : `app.mnemo.crm` (à confirmer avant toute publication : il devient définitif sur les stores). Nom : Mnemo.
- Dans l'app, `NATIVE` est vrai : les fonctions sont appelées sur `https://mnemo-crm.netlify.app` (constante `API`), et le carnet d'adresses est lu par le plugin `@capacitor-community/contacts` (`A['ab-native']`).
- Les fonctions Netlify acceptent les origines de l'app (`capacitor://localhost`, `https://localhost`) **uniquement si `MNEMO_ACCESS_CODE` est défini** et fourni.
- Autorisations déclarées : micro et contacts (`AndroidManifest.xml`, `Info.plist`).
- Android : le workflow GitHub produit `mnemo-android-test` (APK de test, non signé pour le store). iOS : nécessite un Mac ou un service de compilation, et un compte Apple Developer ; jamais compilé à ce jour.
- Pas encore fait : icône et écran de démarrage, signature, fiches des stores, mises à jour à chaud.

## Contacts du téléphone

`S.li` contient tout le réseau hors Mnemo : relations LinkedIn et contacts du carnet d'adresses (`src:'ab'`). Sources : fichier vCard ou CSV (Google, Outlook), sélecteur de contacts du navigateur (Android), carnet natif dans l'app. Ils apparaissent dans l'anneau extérieur de la carte ; « Add to Mnemo » en fait une fiche. Les fiches existantes sont complétées (téléphone, e-mail, société, poste) sans rien écraser. `mergeBooks` évite les doublons LinkedIn/carnet.

## Garder le contact (inspiré de Dex, Clay, Salesforce)

- **Rythme** `c.cadence` (0, 14, 30, 90, 180 jours) → `dueIn(c)` ; la page Today liste « À relancer » (dus d'abord, puis les relations qui s'éteignent), bouton ✓ « Marquer comme contacté ».
- **Historique en un geste** : 5 tuiles sur la fiche (Appel, E-mail, SMS, WhatsApp, Réunion) qui notent un échange daté sans détails, avec Annuler ; `sms` est un canal à part entière.
- **Rappels** : relances avec dates rapides (demain, semaine prochaine, dans un mois) ; pastille rouge sur l'onglet Today (`remindersDue()`) ; notification système une fois par jour si autorisée dans Settings.
- **Anniversaires** `c.birthday` → section « À venir » (14 jours) et message rédigé par l'IA.
- **Groupes** `c.group` (un nom libre, suggestions existantes) → pastilles de filtre sur People et sur la fiche.
- **Années** : `yearsOf(c)` = année de rencontre (`c.metOn`) + années des échanges ; filtre `S.year` partagé par People et la carte.
- **Scan de carte de visite** (onglet Card de Capture) : photo réduite à 1600 px JPEG → Claude (vision) → fiche pré-remplie ; si la personne existe (e-mail ou nom), elle est complétée sans doublon.

## Carte du monde (onglet Map)

- **Aucune dépendance externe** : silhouette des terres Natural Earth 1:50m (domaine public, via `world-atlas` ISC), projection Equal Earth, intégrée dans `WORLD_D` (~128 Ko). Générée par un script (topojson → chemin SVG, découpage à l'antiméridien) ; pour la régénérer : `npm pack world-atlas@2`, décoder `land-50m.json`, simplifier à 1 unité.
- SVG avec `viewBox` : glisser, molette, pincement, double-clic, boutons +/−/recadrer ; pastilles à taille constante regroupées quand elles se chevauchent ; `eqEarth(lat,lng)` donne les coordonnées.
- Lieu = `c.city`, sinon « Where we met » ; ~75 villes résolues sur l'appareil (`GAZ`), le reste via Nominatim (1 req/s, 30 par session, cache `mnemo_geo`).
- Le clic sur une pastille est mémorisé à l'appui (`MAP.down`) car la capture du pointeur redirige le relâchement vers le SVG.

## Sessions programmées (développement continu)

Une tâche programmée « Mnemo — développement continu » relance cette session toutes les 4 h (minute 35) pour avancer sur le backlog, tester, mettre en ligne et faire un compte rendu. Backlog, dans l'ordre :
- [x] a) Deals : probabilité par étape (modifiable), pipeline pondéré, jours dans l'étape (orange > 30 j), date de clôture dépassée, deals sur la fiche contact.
- [x] b) Modèles de messages (e-mail/WhatsApp) avec variables, et relances en série. Modèles dans `S.cfg.tpls` (local à l'appareil, non synchronisés ; 4 modèles par défaut traduits tant que l'utilisateur n'en modifie aucun), variables {first} {name} {company} {project} {city} {last}. Envoi WhatsApp/e-mail = interaction `out:true` sur la fiche ; relances = tâches `seq/seqAt/step/of` ; `seqSweep()` (dans save) les coche (`auto:'reply'`) dès qu'une interaction non envoyée par Mnemo arrive après l'envoi ; renvoyer un message depuis Mnemo coche la relance suivante.
- [x] c) Résumé hebdomadaire des relations sur Today. Carte « Votre semaine » (7 jours glissants) : échanges vs semaine précédente, personnes (+ nouvelles via createdAt), relances faites (`doneAt` posé au cochage), deals avancés (`stageAt`) et gagnés, « Le plus de temps avec », « Ça refroidit » (≥ 3 échanges, silence 4 à 10 semaines). Bilan IA facultatif stocké dans localStorage `mnemo_week` (gardé 7 jours).
- [x] d) Export PDF d'une fiche. Bouton « PDF » sur la fiche → `pdfHtml(c)` (document A4 imprimable : coordonnées, brief, relances ouvertes, deals, « Connaît », 40 derniers échanges avec résumé) dans une iframe cachée + `print()` → « Enregistrer au format PDF ». Arabe en RTL (e-mail/téléphone forcés LTR). Limite : l'impression n'existe pas dans la WebView Android de l'app native (toast d'explication) — à traiter avec un plugin Capacitor si besoin.
- [x] e) Bouton micro dans « Dites-le à Mnemo ». État `TD` (idle/live/busy) : MediaRecorder → `transcribe()` (Whisper) → texte ajouté à la suite de ce qui est tapé, champ focalisé pour relire avant « Classer ». Arrêt auto à 3 min, chrono rouge, état conservé à chaque re-render, champ vidé après classement.
- [x] f) Premier lancement guidé (sans données d'exemple). Au tout premier lancement (aucun `ncrm3_clients` stocké), plus de données d'exemple : guide plein écran `#onb` (état `ONB`, `onbRender()` rappelé après chaque render) en 5 écrans : accueil (Commencer / Découvrir avec des exemples / « J'utilise déjà Mnemo — me connecter »), réseau (LinkedIn, contacts du téléphone, carte de visite, ajout manuel, avec compteurs), code d'accès, connexion Supabase (syncPanel), fin. Drapeau `mnemo_onb`. `?demo` dans l'URL ouvre directement l'espace d'exemple (utile pour les démos investisseurs : https://mnemo-crm.netlify.app/?demo) — les tests l'utilisent. Corrige aussi un bug : après « Repartir de zéro », un rechargement ramenait les exemples.
- [x] g) Audit indépendant et corrections (22 nov.). audit2.js étendu aux nouveautés (feuille de message, éditeur de modèles, bilan hebdo, PDF, 5 écrans du guide) × 5 configurations (desktop/mobile, clair/sombre, EN/FR/AR) + 1 500 contacts (réseau 0,97 s, carte 1,8 s, sauvegarde 25 ms). Corrigé : puces du bilan hebdo trop petites au doigt (36 px), PDF désactivé proprement dans toute app native (iOS aussi). Restent acceptés : cases à cocher 22 px avec zone tactile 44 px ; focus du champ « Dites-le » visible sur son conteneur.
- Backlog suivant (sessions programmées), dans l'ordre :
  - [x] h) Listes intelligentes enregistrées. Bouton « Filtrer » dans People (ville, sans contact depuis 30/60/90/180 j — « jamais » compte comme silencieux —, deal ouvert, relance due), combiné au cercle/groupe/année/recherche ; barre de résumé + « Enregistrer comme liste » ; listes dans `S.cfg.lists` (locales, comme les modèles), puces avec compteur vivant, un geste pour appliquer/retirer, suppression depuis la feuille Filtrer. `peopleList(f)` prend désormais un état de filtre. Corrigé au passage : colonne People plus large que l'écran sur mobile (bouton cachés, anneaux de score invisibles), bouton « N autres personnes chez… » et sélecteur de liens qui débordaient à 360 px, ligne Appel/E-mail/… qui débordait à 320 px. audit2.js détecte désormais les conteneurs plus larges que l'écran ; scratchpad/overflow.js balaie toutes les fiches à 320/360/390 px en EN/FR/AR.
  - [x] i) Fiche deal enrichie. Carte du deal : « Prochaine étape : relance · date » (rouge si en retard) ou « Dernier échange il y a… ». Fenêtre du deal : historique des étapes (`d.hist`, posé par `setStage` et à la création), bloc « Avec {prénom} » (`dealActivity`) : boutons Appel/E-mail/WhatsApp/Rendez-vous (l'échange est noté sur la personne avec le nom du deal en résumé), Écrire un message, rendez-vous à venir, 4 derniers échanges, relances ouvertes cochables, ajout d'une relance avec date (Entrée). Le bloc se rafraîchit seul (`#deal-act`) sans perdre la saisie du formulaire.
  - [x] j) Raccourcis clavier : / recherche, N nouvelle personne, T « Dites-le à Mnemo », R note vocale (sur la personne ouverte), M message, E modifier, J/K personne suivante/précédente, G puis T/P/N/M/D pour naviguer (1,5 s), ? aide (aussi dans Réglages sur les appareils à souris). Inactifs pendant la saisie, avec une fenêtre ouverte, pendant le guide ou une dictée.
  - [x] k) Performances à grande échelle. La carte était déjà rapide (affichage des épingles ~110 ms à 5 000 contacts ; les « 1,8 s » de l'audit étaient son propre délai d'attente — mesure corrigée dans audit2.js). Le vrai goulot était People : liste rendue par tranches (`PL_N`=200, bouton « Afficher 500 de plus », la personne sélectionnée toujours incluse, la recherche porte sur tout le monde) et sélecteur « Lier quelqu'un » rempli seulement à l'ouverture (`linkPickFill`). À 5 000 contacts : ouvrir une fiche 1 670 → 102 ms, People 678 → 159 ms, frappe dans la recherche 263 → 30 ms. Scripts : scratchpad/perf3.js, test-perf.js.
  - [x] l) Nouvel audit (22 nov., 21 h 35) : audit2.js étendu (feuille Filtrer, liste filtrée, liste enregistrée, activité du deal, raccourcis) × 5 configurations. Aucun nouveau défaut ; timings réalistes à 1 500 contacts (réseau 125 ms, carte 106 ms, People 78 ms). Restent acceptés : cases à cocher 22 px (zone 44 px), focus de « Dites-le » sur son conteneur.
- Backlog suivant (proposé le 22 nov.), dans l'ordre :
  - [x] m) Pages Société (`companies()`, `A.company`, regroupement par `normCo` qui ignore LLC/Ltd/Holding…). Fenêtre : chiffres (dans Mnemo, relations LinkedIn/téléphone, pipeline ouvert), « Meilleure porte d'entrée » (contact le plus fort, sinon quelqu'un de Mnemo lié à l'un d'eux), dernier échange, personnes, deals, relances, mémoire récente, relations pas encore dans Mnemo. Ouverte depuis le nom de société sur la fiche, la puce « N autres personnes chez… » et la recherche (⌘K, rubrique Sociétés). `A.go` ferme désormais la fenêtre ouverte avant de naviguer.
  - [x] n) « Ajouter au calendrier » (`icsText`, `A.ics`) : fichier .ics RFC 5545 (texte échappé, lignes pliées) pour un rendez-vous à venir (1 h, rappel 30 min, heure locale convertie en UTC) ou une relance datée (journée entière, rappel 9 h). Boutons sur les rendez-vous à venir de la fiche, dans « À venir » sur Today et sur chaque relance datée de la fiche. Indisponible dans l'app native (toast).
  - [x] o) Liens sur une fiche (section « Liens ») et sur un deal (fenêtre du deal) : `files:[{id,url,label,at}]` sur la personne ou le deal (synchronisés avec eux), `linksBlock`, service reconnu (`service()` : DocSend, Google Docs/Sheets/Slides/Drive, Dropbox, Box, OneDrive/SharePoint, Notion, Figma, Pitch, data rooms Datasite/Intralinks/Ansarada/Firmex/iDeals, Zoom, Teams…), `safeUrl` refuse ce qui n'est pas http(s), ouverture en nouvel onglet noopener. Liens inclus dans le PDF.
  - [x] p) « Préparer ma journée » : bouton dans « À venir » sur Today (rendez-vous et appels datés du jour ; après 17 h sans rendez-vous restant : « Préparer demain »). Fenêtre avec chaque rendez-vous dans l'ordre et son brief (`briefPrompt`, réutilisé si < 12 h, sinon généré un par un et enregistré sur la fiche), bouton « Ouvrir la fiche ».
  - [x] q) Audit (23 nov., 13 h 35) étendu aux pages Société, liens et « Préparer ma journée ». Corrigé : nom de société et bouton « retirer le lien » trop petits au doigt sur mobile ; « 1 meetings » → singulier. Aucun autre défaut ; timings à 1 500 contacts ≤ 132 ms.
- Backlog suivant (proposé le 23 nov.), dans l'ordre :
  - [x] r) Coller un fil d'e-mails : coller un texte multi-ligne (> 200 car.) dans « Dites-le à Mnemo » ouvre la fenêtre « Coller un e-mail » (`A.mail`, aussi dans ⌘K) qui garde les retours à la ligne ; `A.tell` en mode mail (16 000 car.) demande aussi `contacts` (en-têtes + signatures) ; `mailContacts` propose « Compléter X » (champs manquants : e-mail, téléphone, poste, société) ou « Ajouter Y » (nouvelle fiche liée à la personne principale), cases à cocher dans la relecture ; échange classé en type e-mail, daté du dernier message.
  - [x] s) Introductions à double accord : bouton « Présenter » sur la fiche → choix de B + raison → demande d'accord rédigée pour B (WhatsApp / e-mail / copier, notée sur B) + relance « B est-il d'accord… ? » à J+3 → « B est d'accord » → message de mise en relation pour les deux (e-mail aux deux adresses) → statut Présentés, lien A↔B (via 'intro'), échange noté sur les deux, relance fermée ; ou « B a refusé ». Stocké dans `A.intros[{id,to,why,status,at,ask}]`, section « Introductions » sur les deux fiches.
  - [x] t) Deals par projet : champ « Projet » dans la fenêtre du deal (`d.group`, suggestions des projets et groupes existants ; à défaut le groupe de la personne est utilisé — `dealGroup`). Puces au-dessus du tableau (« Tous les deals · n », puis chaque projet avec nombre et montant ouvert), filtre `S.dgrp`, totaux d'en-tête filtrés, nouveau deal pré-rempli avec le projet actif.
  - [x] u) Notes vocales hors ligne : sans réseau (ou si l'envoi échoue pour cause de réseau, `netDown`), l'enregistrement est gardé dans IndexedDB (`mnemo-voice`/`q`, `voiceQueue`) avec un échange « Note vocale · En attente de connexion » sur la fiche ; `voiceQueueRun` (au retour en ligne, au retour sur l'onglet, au démarrage) transcrit, résume, ajoute les relances, remplace l'attente et vide la file. Hors ligne, pas de relecture : tout est classé automatiquement. Les enregistrements eux-mêmes restent sur l'appareil (non synchronisés).
  - [x] v) Audit (24 nov., 5 h 35) étendu aux e-mails collés, introductions, projets de deals et notes en attente. Corrigé : champs « coller un e-mail » et message d'introduction sans nom accessible ; bouton « Supprimer » de l'historique trop petit au doigt (surtout en arabe). Aucun autre défaut ; ≤ 113 ms à 1 500 contacts.
- Backlog suivant (proposé le 24 nov.), dans l'ordre :
  - [x] w) Recherche en langage naturel dans People (`A['pq-ai']`) : Entrée dans la recherche avec ≥ 3 mots → l'IA (modèle rapide) reçoit villes, groupes et années existants et renvoie cercle/groupe/ville/silence/deal/relance/année/texte ; valeurs recalées sur les listes existantes ; résultat = filtres habituels + barre « Enregistrer comme liste ». Moins de 3 mots : recherche simple. Villes : `cityOf(c)` = ville saisie, sinon celle reconnue dans « où nous nous sommes rencontrés » (même gazetteer que la carte, `placeOf`) — utilisée par le filtre Ville, la fenêtre Filtrer et l'IA ; correspondance approchée (Riyad → Riyadh) et ville restée dans le texte libre déplacée vers le filtre.
  - [x] x) « Deals à surveiller » sur Today (`dealsToWatch`) : deals ouverts avec date de clôture dépassée (rouge), > 30 j dans l'étape (orange) ou sans prochaine étape (aucune relance ouverte pour la personne) ; triés par gravité puis montant, 5 max, un geste ouvre le deal ; section masquée quand tout va bien.
  - [x] y) Export du pipeline (boutons « Excel » et « Rapport » sur Deals, suivent le filtre de projet) : CSV UTF-8 avec BOM, « ; » en français (Excel FR) sinon « , », montants bruts, probabilité, pondéré, prochaine étape, jours dans l'étape ; rapport A4 d'une page (`pipeHtml`, imprimé via `printHtml` partagé avec le PDF de fiche) : chiffres clés, par étape, par projet, deals ouverts triés par pondéré, deals à surveiller.
  - [x] z) Assistant « Nettoyer » (`tidyList`, `A.tidy`, sans IA, règles déterministes) : noms tout en majuscules/minuscules → casse correcte (particules de/la/van… en minuscules, traits d'union gérés), e-mails en minuscules sans espaces, liens LinkedIn complétés en https, ville déduite du lieu de rencontre (gazetteer uniquement), une seule orthographe par société (la plus utilisée). Bandeau « N corrections proposées » dans People + ⌘K ; cases à décocher ; jamais appliqué aux données d'exemple ; 20 ms pour 3 000 contacts.
  - [x] aa) Audit (24 nov., 21 h 35) étendu aux deals à surveiller, nettoyage, rapport pipeline et boutons d'export. Corrigé : fond du rapport PDF non déclaré (contraste/rendu en mode sombre). Poids : index.html 492 Ko avant ab) (172 Ko gzip, dont ~128 Ko de carte) ; premier affichage 2,1 s en 4G lente + CPU ×4, puis cache du service worker.
- Backlog suivant (proposé le 24 nov. soir), dans l'ordre :
  - [x] ab) Carte à la demande : le tracé des terres est dans `world.js` (128 Ko, `window.WORLD_D`), chargé par `loadWorld()` à l'ouverture de la carte ou en tâche de fond 3 s après le démarrage ; ajouté au cache du service worker (`mnemo-shell-v3`) et à la copie de l'app mobile (`mobile/scripts/build-www.mjs`). index.html : 172 → 121 Ko gzip. Pour régénérer la carte, écrire le nouveau tracé dans world.js.
  - [x] ac) Actions groupées dans People : bouton « Sélectionner » (`S.pick`, `pickRows`, barre flottante `#pickbar`, sur une ligne défilante au-dessus des onglets sur mobile), « Tout sélectionner » sur la liste filtrée ; actions : Message (modèle au choix → une fenêtre par personne pré-remplie, « 2/3 », Passer, l'envoi enchaîne sur la suivante, Échap arrête — file `BULK`), Groupe (ou le retirer), Rythme de contact, CSV des sélectionnés. Quitter People termine la sélection.
  - [x] ad) Trames de rendez-vous (`MTPL`) dans l'onglet Note de la capture : Premier rendez-vous, Préparation du comité, Appel de due diligence, Appel de suivi — titres à remplir, type et titre pré-remplis, curseur sous la première question. À l'enregistrement d'une note issue d'une trame, l'IA (rapide) extrait jusqu'à 4 relances. NB : scratchpad/tr.py échappe désormais les retours à la ligne (une version antérieure les écrivait bruts).
  - [x] ae) « Ce jour-là » sur Today (`onThisDay`) : anniversaires de rencontre (date de rencontre, sinon premier échange) et de deals gagnés (`stageAt`) dans les 7 prochains jours, à partir d'un an ; 5 max ; bouton « Écrire un message » qui rédige un mot pour l'anniversaire (`A.draft` avec `data-years`).
  - [x] af) Audit (25 nov., 13 h 35) étendu à la sélection groupée, au choix de modèle groupé, aux trames de note et à « Ce jour-là » : aucun nouveau défaut ; ≤ 138 ms à 1 500 contacts.
- Backlog suivant (proposé le 25 nov.), dans l'ordre :
  - [x] ag) Mode voyage (`A.trip`, `tripPeople`, `TRIP`) : ville (correspondance approchée avec `citiesAll`) + dates → « {ville} : qui voir », classé par deal ouvert, relance due, silence > 60 j et force de la relation ; message prêt par personne (« je serai à {ville} du … au … ») ou « Écrire aux N, un par un » (file `BULK` avec `tpl:'__trip'`). Accès : ⌘K, carte (« Préparer un voyage », « Voyage à {lieu} » sur un lieu sélectionné).
  - [x] ah) Annuler au lieu de « Êtes-vous sûr ? » : suppression immédiate d'une fiche (avec ses deals), d'un deal, d'un souvenir, d'une relance, d'un lien, d'un modèle ou d'une liste, et bouton « Annuler » dans le message (7 s). `undoSnap`/`undoToast` restaurent clients+deals d'avant la suppression ; la synchro renvoie l'élément restauré (méta `x` réécrite). Les confirmations restent pour les actions de masse (exemples, sauvegarde, déconnexion).
  - [x] ai) Rythmes suggérés (`cadenceSuggestions`, `A.rhythms`) : personnes sans rythme, ≥ 3 échanges, dernier échange < 1 an → intervalle médian entre échanges arrondi au rythme le plus proche (2 sem./mois/trimestre/6 mois) ; bandeau « N rythmes suggérés » dans People + ⌘K ; rythme modifiable par personne ; décocher = ne plus proposer (`cadenceAsked`).
  - [x] aj) Partager vers Mnemo + raccourcis d'icône : manifest.webmanifest déclare `share_target` (GET `share_title/share_text/share_url`) et 3 `shortcuts` (`?do=record|tell|new`). Au démarrage (`incoming()`), un profil LinkedIn partagé ouvre « Nouvelle personne » pré-remplie, un long texte multi-ligne ouvre « Coller un e-mail », le reste va dans « Dites-le à Mnemo » ; paramètres retirés de l'adresse ; ignoré pendant le guide. Fonctionne pour la PWA installée (Android/Chrome ; iOS ne gère pas share_target). L'app native Capacitor demanderait un plugin d'intention (non fait).
  - [x] ak) Audit (26 nov., 5 h 35) étendu au mode voyage, aux rythmes suggérés et au message « Annuler ». Corrigé : bouton « Annuler » du message (contraste, taille 34 px, souligné), message qui chevauchait la barre d'onglets sur mobile (remonté au-dessus), sélecteur de rythme sans nom accessible, pastille « Deal ouvert » du mode voyage peu contrastée (verte). ≤ 155 ms à 1 500 contacts.
- Backlog suivant (proposé le 26 nov.), dans l'ordre :
  - [x] al) Check-list par deal (`d.check[{id,title,done}]`, `ckBlock`, `CK_TPL`) : trames Due diligence / Closing / Levée de fonds ou étapes libres (Entrée), cocher, supprimer ; barre d'avancement verte dans la fenêtre et sur la carte du deal (« 2/6 ») ; rafraîchie sur place sans perdre la saisie.
  - [x] am) Devise par deal (`d.cur`, sélecteur à côté du montant ; USD, AED, SAR, QAR, KWD, BHD, OMR, EGP, EUR, GBP, CHF). Tous les totaux passent par `dv(d)` = conversion vers la devise d'affichage avec `rates()` (unités pour 1 USD, `RATES_DEF` + `S.cfg.rates` modifiables dans Réglages › Taux de change). Carte : montant d'origine + « ≈ » converti. Changer la devise d'affichage fixe d'abord l'ancienne devise sur les deals qui n'en avaient pas. CSV : montant brut + sa devise. `money(v,cur)` ; 2 décimales en dessous de 10 M (3,75 M).
  - [x] an) Import d'un pipeline (bouton « Importer » sur Deals, `A.dimp`, `DFIELDS`, `guessStage`) : CSV (Excel › Enregistrer sous › CSV ; « ; » ou « , »), colonnes reconnues automatiquement (titre, contact, société, montant, devise, étape, clôture, probabilité, projet, notes) et modifiables ; étapes du fichier associées aux nôtres (DD → Négociation, LOI → Proposition, Closed lost → Perdu…) et modifiables ; montants US et européens, dates jj/mm/aaaa ou ISO, probabilité 60 % ou 0,4 ; contact relié par nom/e-mail, sinon par société, sinon créé (case à cocher). Pas de .xlsx natif.
  - [x] ao) « Pourquoi ce score ? » (`strengthParts` — `strength` en dépend, score inchangé ; `A.why`) : bouton sur la carte de force de la fiche (la carte n'est plus un bouton unique : « Pourquoi ce score ? » + « Voir sur la carte »). Barres Récence /55, Fréquence /30, Deal /8, En mouvement /7 avec explication, et « Pour le remonter » : points gagnés en échangeant cette semaine, +8 avec un deal ouvert, relance/projet ; bouton « Écrire un message ».
  - [x] ap) Audit (27 nov., 1 h 35) étendu à la check-list, l'import de pipeline, les taux de change et « Pourquoi ce score ? ». Corrigé : bouton de suppression d'étape trop petit sur mobile (40 px) ; nombres « 51 / 55 », « 2/6 », « 1/3 » inversés en arabe (isolés en LTR via dir=ltr / U+2066–2069). ≤ 123 ms à 1 500 contacts.
- Backlog suivant (proposé le 27 nov.), dans l'ordre :
  - [x] aq) Changements de poste (`jobMoves`, localStorage `mnemo_moves`) : à chaque import LinkedIn, comparaison des personnes de Mnemo (par URL, e-mail ou nom) avec le nouvel export → changement de société ou de poste ; message « N changements de poste » ; section « Changements de poste » sur Today : Féliciter (message IA), Mettre à jour la fiche (société/poste + note « Passé de A à B »), Ignorer (mémorisé, `off`).
  - [x] ar) Import d'agenda .ics (Réglages › Vos données « Importer un agenda » + ⌘K ; `parseICS`, `icsTime`, `WINTZ`) : lignes repliées, échappements, TZID IANA ou noms Windows d'Outlook (Arabian Standard Time…) convertis via Intl, UTC « Z », journées entières ; événements annulés ignorés ; rendez-vous classés sur chaque participant de Mnemo reconnu par e-mail (insensible à la casse), type Appel si Zoom/Teams/Meet/call ; clé `ics` anti-doublon au réimport ; les rendez-vous futurs apparaissent « À venir ».
  - [x] as) « Comment joindre X ? » (`reachPath`, `A.reach`, ⌘K + bouton sur la page Société quand aucune relation forte n'y travaille) : Dijkstra (tas binaire, scores mis en cache ; 36 ms à 3 000 contacts) depuis vos relations de force ≥ 30, via les liens et les collègues de même société, coût = 1 + (100−force)/50 → « Vous → Khalid → Rana → Zaid (3 étapes) » ; bouton « Demander une introduction à Khalid » (message `__reach` pré-rempli) ; relations LinkedIn directes dans la société listées ; « Vous connaissez déjà X » si cible connue.
  - [x] at) Audit (27 nov., 17 h 35) étendu aux changements de poste, à l'import d'agenda et à « Comment joindre ». Corrigé : pastilles du chemin trop petites sur mobile (34 px), flèches du chemin dans le mauvais sens en arabe (retournées en RTL). ≤ 144 ms à 1 500 contacts.
- Backlog suivant (proposé le 27 nov. soir), dans l'ordre :
  - [x] au) Import WhatsApp (bouton « Importer WhatsApp » dans la section Mémoire de la fiche + ⌘K ; `parseWA`, `waFile`, `zipText`) : .txt Android (12 h/24 h, jj/mm ou mm/jj détecté) ou .zip iPhone lu sans bibliothèque (répertoire central + DecompressionStream 'deflate-raw') ; messages multi-lignes, médias et mention de chiffrement ignorés ; un souvenir WhatsApp par jour (clé `wa|date` anti-doublon) ; puis l'IA (modèle rapide) ajoute un « Résumé de la discussion WhatsApp » et jusqu'à 3 relances. `.section-h` peut désormais passer à la ligne.
  - [x] av) Prévision de closing (`forecast`, `forecastBlock`) : graphique à barres CSS sur Deals (En retard en rouge, 6 mois à venir, Plus tard, Sans date en gris), montant pondéré converti (`dv`) et nombre de deals par mois, suit le filtre de projet, défile horizontalement sur mobile ; ligne « Prévision de closing » dans le rapport PDF (tableau horizontal, la page reste unique).
  - [x] aw) Verrouillage (Réglages › Verrouillage ; localStorage `mnemo_lock` {salt, hash SHA-256 du code, cred WebAuthn, after}) : code 4–6 chiffres jamais stocké en clair, Face ID / empreinte via WebAuthn plateforme (proposé automatiquement s'il existe, déclenché à l'ouverture) ; verrou à l'ouverture et au retour dans l'app (immédiat, 5 ou 15 min) ; écran flouté plein écran, raccourcis bloqués ; 5 erreurs → 30 s d'attente ; « Code oublié ? » efface les données de l'appareil (le compte synchronisé reste). C'est un écran de confidentialité, pas un chiffrement des données.
  - [x] ax) Répondre à un e-mail collé (bouton « Rédiger une réponse » dans « Coller un e-mail » ; `mailPerson`, `myVoice`, `A['mail-reply']`) : interlocuteur reconnu par e-mail ou nom complet, réponse IA (modèle principal) dans la langue de l'e-mail, au ton des 5 derniers messages envoyés depuis Mnemo, avec le dossier de la personne et ses deals ouverts ; E-mail (Re: sujet), Copier, ou « Copier et classer l'échange » (réponse notée « Réponse envoyée » + fil classé comme avant).
  - [x] ay) Audit (28 nov., 12 h 35) étendu à l'import WhatsApp, à la prévision, au verrouillage (réglage + écran) et à la réponse à un e-mail. Corrigé : bouton Fermer des panneaux écrasé par un titre long (« Importer une discussion WhatsApp » à 360 px), libellé accessible du bouton Fermer traduit « Clôture » (clé dédiée « Close window » → Fermer / إغلاق). ≤ 187 ms à 1 500 contacts. Restent acceptés : cases à cocher de 22 px (zone tactile 44 px), focus du champ « Dites-le » porté par son conteneur.
- Backlog suivant (proposé le 28 nov.), dans l'ordre :
  - [x] az) Parties prenantes d'un deal (`DROLE`, `teamOf`, `teamBlock`, `dealsOfPerson` ; champ `d.team` [{id, role}], synchronisé avec le deal) : section « Parties prenantes » sur la fiche deal — ajouter une personne avec un rôle (Décideur, Sponsor, Conseil, Co-investisseur, Bloquant, Impliqué), changer le rôle, retirer ; force de la relation en pastille ; alerte « Aucun décideur identifié » (deal ouvert) et « Relation faible avec X, le décideur » + bouton « Comment joindre… ? » ; carte deal « N parties prenantes · aucun décideur » ; la fiche de la personne liste les deals où elle intervient avec son rôle ; suppression d'une personne la retire des équipes (annulable), fusion de doublons remappe sans doublon.
  - [x] ba) Vœux des fêtes (`holidays`, `HOL`, `holSoon`, `A.greet`, ⌘K « Holiday wishes ») : Ramadan, Aïd al-Fitr, Aïd al-Adha calculés avec le calendrier Umm al-Qura d'Intl (mention ±1 jour selon le croissant), Diwali (table 2026–2032), Noël, Nouvel An ; carte sur Today de J-10 jusqu'à J+1/3 s'il reste des relations ≥ 30 à saluer ; feuille : occasion, public suggéré par ville (Golfe/MENA pour les Aïds, Inde pour Diwali…) ou Tout le monde, filtre de force (Tous / Chaudes et fortes / Fortes), cases à cocher ; « Rédiger N messages » → file un par un (comme l'envoi groupé) avec un vœu IA personnalisé (modèle rapide, repli hors ligne traduit), sans relance programmée par défaut ; envoi → « Vœux envoyés · Ramadan » sur la fiche et `c.greets['ramadan-2027']` (marqué Fait, plus proposé).
  - [x] bb) Engagements (`TASKJ`, `aiTask`, `owed`, champ `who:'them'` sur une relance) : l'IA indique pour chaque engagement s'il est à moi ou promis par l'autre (Dites-le, notes vocales, enregistrements, e-mails, WhatsApp, modèles de réunion) ; l'écran de validation marque « On vous doit » ; Today sépare mes relances et « En attente des autres » (bouton Relancer → rappel IA aimable, sans relance programmée, « relancé le … » mémorisé, repli hors ligne traduit) ; sur la fiche, bouton pour basculer qui doit, et « Je dois / Omar me doit » à la saisie ; l'IA (dossier, revue hebdo) sait ce qu'on me doit. Lignes de relance sur deux niveaux en mobile.
  - [x] bc) Débrief après réunion (`debriefs`, `debRow`, `A.debrief`, `deb-skip`, `CAP.ev`) : section « Comment ça s'est passé ? » sur Today pour les rendez-vous et appels passés depuis 15 min à 3 jours, sans notes (importés de l'agenda, planifiés via Dites-le…) ; Dicter (note vocale) ou Écrire (modèle « Premier rendez-vous » si c'est la première fois, sinon « Appel de suivi », titre et date repris) ; le débrief complète le même rendez-vous (pas de doublon) et les engagements sont extraits ; « Rien à noter » masque (annulable). Une note « Dites-le » ultérieure n'écrase jamais un débrief abandonné.
  - [x] bd) Vitesse du pipeline (`stints`, `velocity`, `velAll` mis en cache, `stallLimit`, `isStalled`, `velocityBlock`) : sur Deals (≥ 3 deals, suit le filtre de projet), durée médiane par étape d'après `d.hist`, % qui passent à l'étape suivante (sur les deals tranchés, Négociation → % gagnés), cycle de vente médian des deals gagnés, taux de réussite gagnés/(gagnés+perdus) ; « Bloqués plus longtemps que d'habitude » = plus de 1,5× la médiane de l'étape (jamais < 14 j ; 30 j tant qu'il y a moins de 3 passages) — même règle pour la carte deal en orange et « Deals à surveiller » ; tableau dans le rapport PDF (toujours une page). Les deals d'exemple ont désormais un historique crédible. Règle finale : bloqué au-delà de 1,5× la médiane pour les étapes courtes, de la médiane elle-même dès qu'elle dépasse 30 j. Corrigé au passage : motifs de « Deals à surveiller » qui débordaient à 360 px (regroupés, passent à la ligne), rapport PDF resserré pour tenir sur une page ; l'audit détecte maintenant le contenu qui dépasse de la vue.
  - [x] be) Audit (29 nov., 12 h 35) : nouveau `scratchpad/audit3.js` (fonctionnel et sécurité) en plus de `audit2.js` (visuel) — injection HTML/JS dans tous les écrans récents, PDF et CSV, sauvegarde/restauration, installation vide, données corrompues ou anciennes, clavier dans les panneaux. Corrigé : lien « javascript: » arrivé par sync/restauration affiché tel quel dans Liens (désormais filtré par `safeUrl`) ; la sauvegarde JSON garde maintenant modèles, listes enregistrées, devise, taux et langue (`CFG_SAFE`, jamais le code d'accès, la clé API ni les clés de sync) et la restauration les remet ; fiche deal qui plantait avec une partie prenante vide (`teamOf` robuste) ; panneaux sans piège de focus (Tab sortait du panneau, focus non rendu) → focus placé dans le panneau, Tab y reste, retour au bouton d'origine à la fermeture.
- Backlog suivant (proposé le 29 nov.), dans l'ordre :
  - [x] bf) Profil investisseur (`c.inv` {min, max, cur, sectors, geos, stages} ; `invBlock`, `A['inv-edit']`, `A['inv-ai']`, `invFits`, listes `INV_SECT/INV_GEO/INV_STG` traduites) : section sur la fiche (ticket, puces) ou, vide, « Ajouter » / « Remplir depuis mes notes » ; éditeur (ticket min–max + devise, puces à cocher, « Autre » libre) ; l'IA propose depuis le dossier, valeurs ramenées aux listes, rien n'est enregistré sans validation ; filtres Secteur / Géographie (Global inclus) / « Peut investir un ticket de » (converti entre devises) et recherche en langage naturel (« investisseurs logistique au Golfe qui peuvent faire 3m ») ; 3 profils d'exemple (Layla, Élodie, Faisal).
  - [x] bg) « Qui inviter sur ce deal ? » (`inviteFor`, `GEO_UP`, `A['who-inv']`, `wi-add`, `wi-msg`, champs deal `sector` / `geo`) : bouton sous les parties prenantes ; classement des personnes ayant un profil investisseur ou un historique de co-investissement : ticket compatible avec la valeur (+30, ou « peut participer » +15), secteur (+30), géographie avec hiérarchie Émirats/Arabie → CCG → MENA (+20, Monde +10), co-investissements passés (+10 chacun, max 20), force de la relation (/5) ; raisons affichées ; « + » ajoute en Co-investisseur ; ✦ rédige une invitation discrète par l'IA (sans détails confidentiels, propose teaser et NDA) et l'envoi est mémorisé (« invité le … »). Deals d'exemple avec secteur et géographie.
  - [x] bh) Deal memo une page (`memoHtml`, `A['deal-memo']`, styles PDF partagés `PDF_CSS`) : bouton « Mémo du deal (PDF) » sur la fiche deal ; l'IA (modèle principal) rédige synthèse, risques clés et prochaines étapes à partir des seuls faits (deal, checklist, parties prenantes, dossier du contact), markdown retiré ; chiffres clés, personnes et rôles, checklist ✓/○, historique des étapes, mention Confidentiel ; sans IA, mémo depuis les notes et relances ouvertes ; tient sur une page A4, RTL en arabe, contenu échappé.
  - [x] bi) Brief vocal (`speakText`, `stopSpeak`, `spkBtn`, `A.speak`, icône `speaker`) : bouton « Écouter » à côté du brief d'une personne et en tête de « Préparer ma journée » ; synthèse vocale de l'appareil (rien ne part sur un serveur), voix locale dans la langue de l'app (fr-FR / ar-SA / en-US), texte nettoyé (markdown, puces) et lu phrase par phrase (contourne la coupure des longues lectures) ; le bouton passe à « Arrêter », s'arrête en changeant de page ou en fermant le panneau ; masqué si l'appareil n'a pas de synthèse vocale.
  - [x] bj) Audit (30 nov., 8 h 35) : nouveau `scratchpad/audit4.js` — axe-core 4.10 (WCAG 2.1 AA) sur toutes les vues et 13 panneaux en anglais, arabe et mode sombre, téléphone lent (CPU ×4, ~615 contacts : vues ≤ 0,4 s, démarrage ≈ 0,5 s) et stockage plein. Corrigé : contrastes insuffisants (bleu d'accent clair `#0071e3` → `#0066cc` comme Apple, sombre `#2997ff` → `#4aa3ff`, orange `#964508`, sous-titres blancs des lignes sélectionnées, raccourcis ⌘K), lien « Ouvrir la fiche » souligné dans le texte, bouton Recherche sans nom en mobile (aria-label), prévision défilable non atteignable au clavier (tabindex) ; stockage plein : le message propose maintenant « Sauvegarder » (export JSON) au lieu de disparaître. axe : 0 violation.
- Backlog suivant (proposé le 30 nov.), dans l'ordre :
  - [x] bk) Stockage IndexedDB (`IDB`, `idbOpen/idbPut/idbGet`, `idbSave` différé 400 ms, `idbFlush` à la mise en arrière-plan, `loadIdb`, `useData`) : base `mnemo-data` qui garde toujours une copie complète (contacts, deals, LinkedIn) ; migration automatique au premier lancement ; localStorage reste la voie rapide tant qu'il a de la place ; s'il est plein, bascule silencieuse en mode `mnemo_store=idb` (copie partielle supprimée, démarrage qui attend IndexedDB avant d'afficher — la sync ne voit jamais une base vide) ; retour au localStorage quand la place revient ; avertissement + bouton Sauvegarder seulement si les deux échouent ; « Code oublié » efface aussi IndexedDB. Testé : 3 014 contacts ≈ 16 Mo rechargés en 174 ms. Le réglage `cfg` reste en localStorage (petit).
  - [x] bl) Suivi de levée par investisseur (`d.raise` {target}, `d.ivs` [{id, st, amt, at, hist}], `raiseBlock`, `raiseSum`, `ivSet`, statuts `IVST`) : section « Levée » sur la fiche deal (« Suivre une levée », objectif = valeur du deal par défaut) ; investisseurs (profils investisseurs en tête de liste) avec statut Contacté → NDA signé → Data room → Offre / Refusé, montant indicatif, date du statut et historique ; total des offres vs objectif (barre %), montant encore en discussion, entonnoir par statut ; « sans nouvelles depuis N jours » au-delà de 14 j ; relance planifiée en un geste ; « Qui inviter ? » et l'invitation envoyée ajoutent au suivi et ne reproposent plus ceux qui y sont ; carte deal « Levée : X en offres · N investisseurs · % » ; ligne dans le mémo PDF ; suppression/fusion de personne prises en compte.
  - [ ] bm) Rappels du matin : notification locale (PWA et app native) avec les relances dues, débriefs en attente, vœux à préparer — à l'heure choisie, sans serveur.
  - [ ] bn) Objectifs de relation (à la Dex) : objectif hebdomadaire (ex. 5 échanges avec le cercle proche), série en cours, relations qui se refroidissent par cercle, sur Today.
  - [ ] bo) Audit indépendant + corrections (audit2 visuel, audit3 fonctionnel/sécurité, audit4 axe/perf).
  - Bloqué par Lucas : résumé quotidien par e-mail — demande un service d'envoi (ex. Resend, Postmark) et sa clé API dans Netlify.
  - Décision Lucas : espace d'équipe partagé (plusieurs utilisateurs sur les mêmes contacts/deals) — demande un changement du schéma Supabase et une gestion des invitations ; à valider avant de commencer.
  - Bloqué par Lucas : synchronisation des modèles de messages et des listes enregistrées (il faut ajouter 'cfg' au CHECK de `mnemo_items.kind` dans Supabase — une ligne SQL à exécuter).

Bloqué en attente de Lucas : compte Apple Developer + Mac/service de build (iOS), compte Google Play, identifiants OAuth Google/Microsoft (sync e-mails/agenda), compte Stripe (abonnements), suppression des projets Netlify `mnemodeals` et `crmlucasridolfi`, crochets du deck, identifiant d'app.

## IA : réflexion des modèles

Les modèles Claude actuels réfléchissent avant de répondre, et cette réflexion compte dans `max_tokens`. `ai()` envoie `output_config.effort` (low pour l'extraction rapide, medium sinon), ajoute 3 000 jetons de marge, et lève une erreur si la réponse est vide ou coupée. Le proxy laisse passer `effort` (low/medium/high) et jusqu'à 8 000 jetons.

## Nouveautés du 21/11/2026

- **Import audio** (Capture → Voice → Import an audio file) : notes vocales WhatsApp `.opus`, mémos iPhone, MP3… Au-delà de 4 Mo ou format non accepté par Whisper : décodage sur l'appareil, 16 kHz mono, morceaux WAV de 100 s.
- **Rendez-vous à venir** : un échange daté dans le futur est « Upcoming », n'entre pas dans le dernier contact ni la force (`pastEvents`), apparaît dans « Coming up » avec « Brief me ». Bouton « Plan a meeting » sur la fiche.
- **Dites-le à Mnemo** (champ sur Today) : une phrase → l'IA identifie la personne (ou en propose une nouvelle), le type, la date, les relances et les personnes mentionnées → écran de validation.
- **Doublons** : même e-mail, téléphone ou nom ; fusion qui conserve tout (échanges, relances, deals, présentations, liens) ; « Pas la même personne » mémorisé (`notDup`).
- **Enregistrer dans les contacts** : export vCard d'une fiche.
- **Hors ligne** : `sw.js` (réseau d'abord, cache ensuite), enregistré seulement sur le site en HTTPS, jamais dans l'app native.

## Accessibilité (audit du 17/11/2026)

Contraste AA vérifié automatiquement (texte secondaire `#5f5f64`, tertiaire `#6e6e73`, surfaces bleues `--accent-fill` sous texte blanc, couleurs d'avatar foncées), libellés sur tous les champs, zones tactiles ≥ 34 px sur téléphone (cases à cocher : cercle 22 px, zone 44 px). Script : audit en boîte noire sur 5 configurations (ordinateur/téléphone, clair/sombre, EN/FR/AR).

## Qui connaît qui (liens entre contacts)

- `linkMap()` réunit trois sources, lues dans les deux sens : liens déclarés (`c.links=[{id,why,via}]`), présentations (`introBy`), et personnes nommées dans les notes (nom complet n'importe où, ou prénom seul s'il est unique dans Mnemo, écrit avec sa majuscule et pas en début de phrase). `c.unlinks` supprime une mention détectée à tort. Cache `LKM`, vidé à chaque `save()`.
- Affichage : section « Circle » de la fiche (liste, « N en commun », ajout, retrait, meilleure porte d'entrée pour un lien faible), arêtes sur la carte, « Vos connecteurs » dans la vue d'ensemble.
- La capture vocale envoie à l'IA la liste des 150 contacts les plus proches et propose de lier ceux mentionnés.
- LinkedIn ne fournit pas les relations en commun : ce graphe est construit uniquement à partir des données de l'utilisateur.

## Synchronisation Supabase (Mnemo 2)

- Projet Supabase : « CRM », `https://bokgaovvctreikgcggwf.supabase.co` (URL et clé publique `sb_publishable_…` inscrites dans `SB_DEFAULT` ; cette clé est publique par conception, la protection vient de la RLS — ne jamais y mettre la clé `secret`/`service_role`).
- Local d'abord : l'app lit et écrit toujours dans localStorage. Connecté (e-mail + mot de passe Supabase), chaque contact, chaque deal et la liste LinkedIn sont répliqués en une ligne de `mnemo_items` (`user_id, kind, id, data jsonb, deleted, updated_ms, server_at`).
- Algorithme (`syncRun`) : marquer les changements locaux (hash par enregistrement, tombstone pour les suppressions) → tirer les lignes modifiées depuis le curseur `server_at` → pousser les enregistrements modifiés. Conflit : **la modification la plus récente d'un enregistrement gagne** (par contact entier, pas par note). Au tout premier sync d'un appareil, la copie du compte gagne sur une copie locale de même identifiant.
- Déclencheurs : 1,5 s après chaque `save()`, au chargement, au retour sur l'onglet, au retour en ligne, toutes les 60 s.
- Jamais synchronisés : données d'exemple (`sample:true`), réglages, clés, code d'accès.
- État local dans `mnemo_sync` (session, méta par enregistrement, curseur). Réglages dans `ncrm3_cfg` : `syncUrl`, `syncKey` (distincts de `sbUrl`/`sbKey` de la version classique, dont le schéma est différent).
- Appels REST directs (`sbFetch`), sans bibliothèque supabase-js.

## Audit de l'ancienne version (novembre 2026)

Bugs constatés dans `classic.html` : nom affiché en double (« Sophie Sophie Martin ») ; mobile inutilisable (sidebar fixe) ; langues mélangées ; `saveClients()` inexistant → notes d'équipe et import de contact partagé jamais enregistrés (corrigé) ; `addSequenceStep()` inexistant ; service worker enregistré depuis une URL `blob:` → jamais actif (pas de mode hors ligne) ; Zoom/Aircall/Plaud appelés depuis le navigateur (bloqués par CORS, secrets en localStorage) ; `esc()` n'échappait pas les guillemets et liens `javascript:` possibles ; sync Supabase partielle (tâches, deals, suppressions non synchronisés) ; enregistrements longs > 6 Mo rejetés par Netlify ; audio iPhone envoyé comme `.webm` → rejeté par Whisper (corrigé dans `whisper.js`).

## À faire

| Priorité | Sujet |
|---|---|
| P0 | Fusionner `main-hd09fy` dans `main` pour mettre Mnemo 2 en production |
| P0 | Vérifier `OPENAI_API_KEY` et `ANTHROPIC_API_KEY` sur Netlify, tester vocal + IA en réel |
| P0 | Définir `MNEMO_ACCESS_CODE` sur Netlify puis le saisir dans Settings (sans lui, seule la vérification d'origine protège les fonctions) |
| P0 | Exécuter `supabase/schema.sql` dans Supabase, puis valider la synchronisation en réel sur deux appareils (testée seulement contre un serveur simulé) |
| P1 | Réintégrer dans Mnemo 2 les synchronisations utiles (Outlook/Gmail/Calendar) via fonctions serveur |
| P2 | Multi-utilisateurs, export PDF, séquences email |

## Liens

- Notion — Vision : https://www.notion.so/322dd3c8b0eb80e394dfd1f629ab622a
- Notion — Coding & API : https://www.notion.so/324dd3c8b0eb81e3a602f0ccf5392687
- Notion — Plan d'action : https://www.notion.so/32add3c8b0eb81ffab02ff5e815cadd7
- Notion — Analyse concurrentielle : https://www.notion.so/326dd3c8b0eb8141bc98dcaffb90dead
- Survey : https://docs.google.com/forms/d/e/1FAIpQLScVL4RjdOFwHgySCIKAtpVixnbHn0-0t5lqWFc5n7XNZhytJQ/viewform

## Historique

- **Mars 2026 (local)** — version classique : vues, fiche 8 onglets, intégrations, PDF, ⌘K, notes Notion, survey.
- **Oct.–nov. 2026** — audit, migration vocale vers Whisper, dropdowns, `MEMORY.md`.
- **Nov. 2026 (cloud)** — **Mnemo 2** : réécriture complète (design sobre, 4 vues, carte des relations + import LinkedIn, vocal segmenté, FR/EN/AR, mobile). Ancienne version conservée dans `classic.html`.
