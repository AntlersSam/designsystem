# Brief — Diastasis des grands droits

Source : article Hey Lilie « Diastasis des grands droits : bilan, exercices,
reprise », Sandrine Galliac Alanbari, mis à jour le 27 novembre 2026
(https://www.hey-lilie.fr/diastasis-grands-droits-reeducation/). Extrait dans
`sujets/diastasis-grands-droits/article.md`. Écrit **et relu** par l'autrice
elle-même : pas de relecture indépendante indiquée.

Vérification faite le 15 décembre 2026 sur PubMed (résumés de toutes les
références indexées ; texte intégral PMC lu pour la recommandation EHS,
Beamish 2025 et Capoccia Giovannini 2026). Détail et statuts : `sources.md`.

## La question

**Face à un diastasis des grands droits, faut-il vraiment interdire les
abdominaux ?**

Choix de la rédaction : c'est la question que pose la patiente de
l'article (« deux doigts d'écart, plus d'abdominaux ni de course »), celle
que se posent les praticien·nes, et la seule à laquelle un essai randomisé
répond directement (Gluppe 2023). Les autres angles (mesure, chirurgie,
reprise de la course) deviennent des chapitres du YouTube.

## La réponse (= « À retenir », identique dans les deux formats)

> Un diastasis n'interdit pas, à lui seul, les abdominaux : on rééduque la
> force et le contrôle du tronc, plus que l'écart en centimètres.

(23 mots. « À lui seul » reprend l'article ; on ne dit pas « les abdominaux
sont sans danger » : un seul essai, à six à douze mois du post-partum.)

## Chaîne causale (YouTube, 5 maillons = 5 chapitres)

1. **Mesurer l'écart** : la ligne blanche s'amincit et s'élargit → les grands
   droits s'écartent → seuil EHS de 2 cm, mais après une première grossesse
   un écart plus large reste habituel (Mota 2018) → six femmes sur dix à six
   semaines, une sur trois à un an (Sperstad 2016).
2. **Ce qu'il n'explique pas** : pas plus de faiblesse périnéale, de fuites,
   de prolapsus ni de douleurs lombo-pelviennes (Bø 2017, Sperstad 2016,
   Benjamin 2019) → peut-être une force abdominale moindre et des douleurs
   abdominales (Gluppe 2021, données fragiles).
3. **Les grands droits bougent** : en échographie, le relevé de tête
   rapproche les grands droits, le rentrer de ventre maximal élargit l'écart
   sous l'ombilic (Gluppe 2020) → effets immédiats → douze semaines de
   curl-ups n'aggravent pas l'écart et renforcent (Gluppe 2023).
4. **Ce que vaut l'exercice** : quelques millimètres gagnés sur l'écart
   (Benjamin 2023, Beamish 2025), plus d'effet démontré pour le transverse
   seul (Lyons 2026) → l'objectif est la fonction, pas la fermeture.
5. **Construire la reprise** : progression d'expert (livre), reprise de la
   course par consensus Delphi (Christopher 2024, Deering 2024) → signaux de
   réorientation (hernie), avis chirurgical si gêne persistante (EHS 2021,
   Bracale 2025, Olsson 2019).

## Angle du réel (un seul maillon : le 3)

**Les grands droits qui bougent sous la sonde** : relevé de tête → ils se
rapprochent ; rentrer de ventre maximal → l'écart s'élargit sous l'ombilic ;
puis l'essai de douze semaines qui montre que les curl-ups n'aggravent pas
l'écart. C'est le maillon le plus visuel (deux muscles qui se rapprochent ou
s'écartent sur une coupe) et celui qui répond directement à la question.

## Schéma proposé

Référence : `.claude/skills/hey-lilie-motion/references/schemas.md`.

- **Aucun schéma existant ne convient** (`HLA.pelvis` est sagittal,
  `HLA.caisson` montre la paroi en profil). Schéma à ajouter selon
  `schemas.md` § 5, à partir d'un atlas (§ 4, références à demander) :
  **`HLA.paroi` — coupe transversale de la paroi abdominale antérieure, au
  niveau sus-ombilical**, antérieur en haut.
  - Parties : `rectusL`, `rectusR` (grands droits, dans leur gaine), `linea`
    (ligne blanche, bande médiane), `oblExt`, `oblInt`, `transverse`
    (latéraux, en trois couches), `viscera` (gris, en arrière), `skin`,
    `probe` (sonde d'échographie schématique, optionnelle), `caliper` (pied à
    coulisse schématique, YouTube chapitre 1).
  - États :
    - `gap` 0 = ligne blanche étroite et épaisse ; 1 = **diastasis** (ligne
      blanche amincie et élargie, grands droits écartés) ;
    - `curl` 0 → 1 = **relevé de tête** : les grands droits se contractent,
      s'épaississent et se rapprochent ; la ligne blanche se plisse un peu
      (déformation de Lee et Hodges, YouTube seulement) ;
    - `draw` 0 → 1 = **rentrer de ventre maximal** : le transverse se
      contracte et tire en dehors ; l'écart s'élargit (montrer sur la coupe
      **sous-ombilicale** : soit un second niveau `level: "sous"`, soit un
      carton « sous l'ombilic » sur la même coupe) ;
    - `dome` 0 → 1 = bombement de la ligne blanche à l'effort (YouTube,
      chapitre 4) ;
    - `strength` : épaisseur des grands droits (essai de douze semaines).
  - Couleurs : violet = grands droits (le sujet) ; ambre = la ligne blanche
    élargie (le problème) ; gris = obliques, transverse, viscères, sauf
    quand le transverse agit (violet au moment du rentrer de ventre).
- États joués, dans l'ordre du réel :
  1. `gap 0` sur « reliés au milieu par la ligne blanche » ;
  2. `gap 0 → 1` sur « s'amincit et s'élargit » puis « s'écartent » ;
  3. `probe` qui se pose, `curl 0 → 1` sur « rapproche » ;
  4. retour `curl 0`, `draw 0 → 1` sur « élargit » (carton « sous
     l'ombilic ») ;
  5. étude : piles de feuilles 35 / 35 (Gluppe 2023 : n = 70, deux bras ;
     répartition exacte par bras non lue dans le résumé, à afficher « n =
     70 » seulement si non confirmé), `strength` qui monte, `gap` qui ne
     bouge pas ; note « Limite : un seul essai, 6 à 12 mois post-partum ».
- « Schéma simplifié » en légende (gaines des droits et couches latérales
  stylisées).
- YouTube, second schéma **morphé du premier** au chapitre 5 : la ligne de la
  ligne blanche devient une ligne de parcours (respiration et contrôle →
  renforcement global → curl-ups → course → réévaluation), un point qui
  avance ; deux sorties en ambre : « hernie → avis médical », « gêne
  persistante → avis chirurgical ».
- Chapitre 1 : afficher les trois repères de mesure en petit gabarit vertical
  à côté de la coupe (processus xiphoïde, 3 cm au-dessus de l'ombilic, 2 cm
  au-dessous), sans changer de schéma.

## Messages par profession (sans prendre parti)

- **Commun (kinés et sages-femmes)** : le bilan porte sur la paroi (écart
  aux mêmes repères, au repos et au relevé de tête, bombement, respiration),
  le périnée et les objectifs de la patiente ; l'écart seul ne dicte ni
  l'interdiction des abdominaux ni celle du sport.
- **Ce qui relève du médecin ou du chirurgien** : suspicion de hernie,
  imagerie autre que l'échographie de suivi, indication chirurgicale
  (« le kiné n'en pose pas l'indication », article ; EHS : décision partagée
  patiente-chirurgien pour la technique).
- Nous **ne tranchons pas** le cadre de chaque profession pour la
  rééducation abdominale du post-partum (prescription, actes, prise en
  charge) : aucun texte réglementaire n'a pu être lu (Légifrance et HAS
  injoignables depuis cet environnement). Voir questions ouvertes.

## Niveau de preuve et limites (à dire à voix haute)

| affirmation | type d'étude | certitude |
|---|---|---|
| Définition : écart > 2 cm | recommandation EHS 2021, énoncé de bonne pratique | preuves de faible niveau, recommandation « forte (rehaussée) » |
| Mesure : échographie ou pied à coulisse à 3 cm au-dessus de l'ombilic | EHS 2021 | faible, recommandation faible |
| Valeurs habituelles post-partum 17–28 mm (2 cm au-dessus de l'ombilic, 6 mois) | étude descriptive, n = 84 primipares (Mota 2018) | descriptif, un seul centre |
| Prévalence 60 % à 6 semaines, 32,6 % à 12 mois | cohorte prospective, n = 300 (Sperstad 2016), palpation ≥ 2 travers de doigt | observationnel ; diastasis surtout légers |
| Pas plus de faiblesse périnéale, de fuites, de prolapsus | même cohorte (Bø 2017) | observationnel |
| Pas d'association avec la douleur lombo-pelvienne ni l'incontinence | revue systématique, 12 études, 2 242 participantes (Benjamin 2019) | qualité des études faible |
| Force abdominale plus faible, douleurs abdominales | transversale, n = 72 (Gluppe 2021) | force : non significative après ajustement |
| Relevé de tête rapproche, rentrer de ventre élargit sous l'ombilic | transversale, n = 38 (Gluppe 2020) | effets immédiats |
| Curl-ups 12 semaines : écart inchangé, force et épaisseur en hausse | ECR, n = 70, évaluateur en aveugle (Gluppe 2023) | un seul essai, pas de GRADE propre |
| Exercice abdominal : −0,43 cm | méta-analyse, 6 ECR, 161 femmes (Benjamin 2023) | GRADE modéré |
| Exercice abdominal : −0,52 cm (−0,35 cm sans co-intervention) | méta-analyse, 5 ECR, 173 (4 ECR, 133) (Beamish 2025) | GRADE faible (modéré) |
| Transverse seul : plus d'effet significatif | méta-analyse, 3 études (Lyons 2026) | hétérogénéité « considérable » |
| Reprise de la course | 2 consensus Delphi (Christopher 2024, Deering 2024) | avis d'experts |
| Seuil chirurgical 2,5 cm, exercice en première intention | consensus Delphi de chirurgiens (Bracale 2025) | avis d'experts |
| Chirurgie : fonction améliorée chez 98 % | cohorte sans groupe contrôle, n = 60 (Olsson 2019) | faible |
| Progression (respiration, pas de contraction forcée du transverse) | livre (Galliac Alanbari 2026) | position d'expert |

Ce qu'on ne sait pas : le seuil d'écart cliniquement significatif ; la
portée clinique de la déformation de la ligne blanche ; le meilleur
exercice, sa dose et son moment ; l'effet de l'exercice sur les symptômes ;
les sportives (impact, haltérophilie) ; chirurgie contre rééducation bien
conduite.

## Points de vigilance

- **Réorienter vers le médecin** (article ; position d'expert) : tuméfaction
  ou masse de la ligne blanche, douleur localisée à l'ombilic ou en
  épigastre (suspicion de hernie) ; douleur abdominale aiguë, croissante ou
  avec signes digestifs ou généraux ; douleur persistante sur une cicatrice
  de césarienne.
- **Avis chirurgical** (viscéral ou plastique) : gêne fonctionnelle ou
  esthétique importante malgré une rééducation bien conduite ; décision
  partagée (EHS 2021).
- **Ne pas attribuer au diastasis** des fuites ou une lombalgie : ces
  symptômes s'évaluent pour eux-mêmes (Bø 2017, Benjamin 2019).
- **Ne pas promettre la fermeture** de la ligne blanche : quelques
  millimètres en moyenne.

## Écarts avec l'article

Signalés, pas corrigés en silence. Les textes vidéo ne reprennent pas ces
formulations.

1. **Normes de Beer (2009) présentées comme seuils** : l'article donne
   « environ 7 mm au xiphoïde, 13 mm à 3 cm au-dessus de l'ombilic et 8 mm
   à 2 cm en dessous » comme « normes ». Ce sont les **moyennes** (7 ± 5,
   13 ± 7, 8 ± 6 mm). Les limites de la normale retenues par Beer (90e
   percentile) sont **15 mm, 22 mm et 16 mm**. Référence citée de seconde
   main via le livre ; vérifiée sur PubMed (Clin Anat 2009;22(6):706-11).
2. **Électrostimulation** : « associer électrostimulation et exercice
   pourrait réduire un peu plus l'écart, mais les essais sont petits » n'a
   **aucune référence** dans l'article. Non repris dans les textes.
3. **Benjamin 2019 mal attribué** : « Ce qu'il faut en retenir » attribue à
   Benjamin 2019 les douleurs abdominales ; elles viennent de Gluppe 2021.
   Benjamin 2019 retient aussi, avec des preuves faibles, une **petite
   association avec le prolapsus** et un lien entre largeur de l'écart et
   sévérité de la lombalgie, non mentionnés.
4. **ANAES 2002 et Petronilla 2023 se contredisent** dans le même
   paragraphe : l'article dit la mesure clinique « reproductible d'une séance
   à l'autre » (Petronilla : fiabilité intra- et inter-examinateurs bonne)
   puis qu'elle « varie entre examinateurs » (ANAES). Préciser que la
   donnée ANAES est ancienne (2002), et que Petronilla mesurait à
   l'ombilic et à 4,5 cm, pas aux repères EHS. ANAES non relue (HAS
   injoignable), citée de seconde main.
5. **Petronilla 2023 — nom d'autrice probable inversé** : PubMed indexe
   « Petronilla OC » (prénom indexé : « Ojukwu Chidiebele ») ; le nom de
   famille est vraisemblablement Ojukwu. À vérifier sur le site de la revue
   avant de garder « Petronilla, 2023 ».
6. **Gluppe 2018 « centré sur le périnée »** : la conclusion de l'essai
   décrit un programme incluant le renforcement **du périnée et des
   abdominaux** ; c'est une analyse secondaire, diastasis jugé à la
   palpation, femmes avec et sans diastasis incluses.
7. **Lyons 2026 présenté comme « sa mise à jour »** (de Gluppe 2021) : même
   question et même stratégie de recherche, mais **autres auteurs**
   (Lyons G, Nogueira R, Viana SW, et al.) ; la citation de l'article omet
   les initiales et le numéro d'article.
8. **Benjamin 2023 « non cliniquement significatif »** : Beamish 2025
   (texte intégral) juge cette conclusion « peut-être prématurée », faute de
   différence minimale cliniquement importante établie pour l'écart.
   L'article ne donne que le jugement de Benjamin.
9. **« Environ 3 à 5 mm »** (encadré « En 30 secondes ») : conforme à
   Benjamin 2023 et Beamish 2025, mais une méta-analyse d'avril 2026 non
   citée (Capoccia Giovannini, Hernia, 9 ECR, 450 femmes) trouve −8 mm,
   avec une hétérogénéité > 91 %, des valeurs de départ aberrantes dans un
   essai (jusqu'à 187 mm) et un suivi de deux mois ; aucune différence sur
   l'incapacité (Oswestry). Les textes disent « quelques millimètres » et
   « les estimations varient ».
10. **Lee et Hodges 2016 et le transverse** : les auteurs concluent que la
    préactivation du transverse, « longtemps déconseillée, pourrait avoir un
    effet positif » sur la mécanique de la paroi ; le livre déconseille la
    contraction forcée du transverse. L'article juxtapose les deux sans
    dire qu'ils tirent en sens contraire. Les textes distinguent
    « préactivation » (étude) et « contraction forcée » (position d'expert).
11. **Gluppe 2020** : population « pares » (âge moyen 36 ans), pas
    seulement post-partum récent ; la contraction périnéale **seule** élargit
    aussi l'écart sous l'ombilic (−2,8 mm), pas seulement associée au rentrer
    de ventre.
12. **EHS 2021, « après une décision partagée »** : la décision partagée
    porte sur le choix de la technique (KQ7) ; la plicature est une
    « clinical expertise guidance ». Nuance mineure.
13. **Algorithme britannique 2019** (attendre trois mois avant de courir) :
    cité via le livre, non identifié ni vérifié ; non repris dans les textes.
14. **Sperstad 2016** : la palpation se faisait à 4,5 cm au-dessus, à
    l'ombilic et à 4,5 cm au-dessous, pas aux repères EHS ; les auteurs
    parlent de diastasis « légers » (« mild »). Les chiffres sont exacts.

## Choix de la rédaction (autonomie demandée)

- Question centrée sur les abdominaux plutôt que sur la mesure ou la
  chirurgie : seule réponse appuyée sur un essai randomisé.
- « Société européenne de la hernie » dite en français à la voix (pour
  Perle), « European Hernia Society, 2021 » à l'écran.
- Pas de chiffre d'électrostimulation, de taping ni de ceinture (non sourcé
  ou hors sujet).
- La méta-analyse Capoccia Giovannini 2026 n'est pas chiffrée à la voix
  (qualité douteuse) mais justifie « les estimations varient ».
- La réorientation et le seuil chirurgical restent au YouTube ; le réel ne
  garde que le mécanisme sous la sonde.

## CTA

- Réel : « Enregistrez-le » + l'article Hey Lilie (bilan complet,
  références).
- YouTube : formation **Sport et Périnée : du bilan à l'Activité physique
  adaptée** (Ghaya Baccouche, 28 h sur 4 jours, Paris République, 1 000 €,
  financement FIFPL **kinés uniquement**) + article en description.

## Questions ouvertes pour l'utilisateur

1. Faire corriger l'article avant publication (écarts 1, 2, 3, 4 surtout),
   pour que la description YouTube et l'article disent la même chose ?
2. Cadre professionnel : souhaitez-vous une phrase sur la rééducation
   abdominale du post-partum par profession (prescription pour le kiné,
   champ de la sage-femme) ? Non écrite faute de texte vérifié.
3. Nouveau schéma `HLA.paroi` (coupe transversale) : avez-vous des captures
   d'atlas (coupe axiale sus- et sous-ombilicale de la paroi) pour le tracer
   (`schemas.md` § 4) ?
4. La formation est financée FIFPL pour les kinés seulement : garder ce CTA
   pour un public mixte, ou ajouter l'article seul pour les sages-femmes ?
5. Relecture indépendante possible (chirurgien de paroi, autre kiné) ?
   L'article est relu par son autrice seule, cofondatrice de Hey Lilie et
   autrice de l'ouvrage cité.
6. ClinicalTrials.gov injoignable depuis cet environnement : l'enregistrement
   de l'essai Gluppe 2023 (NCT04122924) n'a pas été relu ; l'autoriser dans
   les réglages réseau si vous voulez ce contrôle.
