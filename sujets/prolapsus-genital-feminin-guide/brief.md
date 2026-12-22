# Brief — Prolapsus génital : rééducation ou pessaire ?

Source : article Hey Lilie « Prolapsus génital : la RBP HAS 2021 pour kinés
et SF », Sandrine Galliac Alanbari
(https://www.hey-lilie.fr/prolapsus-genital-feminin-guide-kine-rbp-has-2021-reco329/).
Extrait dans `sujets/prolapsus-genital-feminin-guide/article.md`. Aucune
relecture indépendante indiquée. Slug conservé tel que créé par la veille
(`prolapsus-genital-feminin-guide`), pour ne pas casser `blog-index.json`.

Mode autonome demandé : aucune question posée en cours de route ; les choix
faits sont notés ci-dessous (« Choix de la rédaction »), les points à
trancher en fin de fichier.

## La question

**Prolapsus symptomatique : faut-il commencer par la rééducation ou par le
pessaire ?**

C'est la question que pose l'ordonnance type (« rééducation périnéale » pour
une sensation de boule vaginale), et c'est le cœur de la recommandation HAS
2021. L'article en couvre beaucoup d'autres (protocole par stade, chirurgie,
complications prothétiques) : elles restent en périphérie du YouTube ou sont
écartées faute de source vérifiée.

## La réponse (= « À retenir », identique dans les deux formats)

> Pas l'un ou l'autre : le pessaire se propose à toute patiente
> symptomatique, et la rééducation aussi quand le prolapsus est modéré.

(21 mots. Fidélité : la HAS place les deux en première intention, grade C
chacun ; elle ne dit pas que la rééducation « ne remplace pas » le pessaire.
On ne reprend donc pas la formulation de l'article « la rééducation est un
complément ou une alternative choisie en cas de refus ».)

## Chaîne causale (YouTube, 5 maillons = 5 chapitres)

1. **Mesurer la descente** : à l'effort de poussée, la pression abdominale
   pousse, une paroi vaginale s'affaisse avec l'organe qui s'y appuie
   (cystocèle, hystéroptose, rectocèle) → le stade POP-Q se mesure par
   rapport à l'hymen → le stade dit l'anatomie, pas la gêne : on ne traite
   que le prolapsus symptomatique.
2. **Le pessaire d'abord** : soutien passif → HAS : à proposer à toutes les
   patientes symptomatiques, quels que soient l'âge et le stade (grade C) →
   Cochrane 2020 : effet du pessaire seul incertain, plus d'effets
   indésirables.
3. **Le plancher qui remonte** : soutien actif, le plancher se contracte et
   fait contre-appui → HAS : rééducation en première intention si prolapsus
   modéré (grade C ; stade < 3, AE) → POPPY, Braekken : effet réel mais
   modeste.
4. **Les deux ensemble** : pessaire + rééducation > rééducation seule
   (1 essai, certitude modérée) → mesures hygiéno-diététiques autour (peu
   de données) → ce qui n'est pas recommandé (électrostimulation à domicile,
   laser, radiofréquence ; rééducation post-partum pour traiter ou prévenir
   un prolapsus).
5. **Passer la main** : près d'une femme sur quatre passe du pessaire à la
   chirurgie en deux ans → rééducation péri-opératoire sans effet ajouté
   démontré → complication après prothèse : chirurgien d'abord.

## Angle du réel (un seul mécanisme)

**Les deux soutiens.** À l'effort, la paroi vaginale antérieure s'affaisse
avec la vessie ; le pessaire la retient, passivement ; le plancher pelvien se
contracte et remonte, activement. C'est le maillon le plus visuel (une paroi
qui descend, deux choses qui la retiennent) et celui qui répond directement à
la question : on n'a pas à choisir. Une seule étude dite (Cheung 2016, 276
femmes), un seul niveau de preuve (grade C).

## Schéma proposé

Référence : `.claude/skills/hey-lilie-motion/references/schemas.md`.

- **Schéma principal : `HLA.pelvis`** (coupe sagittale, antérieur à gauche).
  Parties utiles : `bladder`, `vagina`, `uterus`, `rectum`, `floor`, `body`,
  `pubis`, `sacrum`. Violet = ce qui soutient (pessaire, plancher) ; ambre =
  la paroi qui s'affaisse et la pression.
- États existants : `cysto` (cystocèle), `hystero` (hystéroptose), `recto`
  (rectocèle), `lift` (1 = contraction, −1 = poussée).
- **Pièce manquante dans la bibliothèque : `pessary`** (anneau schématique
  vu en coupe dans le tiers supérieur du vagin, sous le col). À ajouter selon
  `schemas.md` § 5, avec un état `pessary` 0 → 1 (apparition, puis
  `cysto` limité à environ 0,3 tant que `pessary` = 1). Rendre une planche
  `schema-sheet.mjs` (`cysto=1,lift=-1;pessary=1,cysto=0.3;lift=1`) avant
  d'animer.
- États joués, dans l'ordre du réel :
  1. repos (`lift 0`, `cysto 0`) ;
  2. poussée (`lift −1`) puis `cysto 1` sur « s'affaisse » ;
  3. `pessary 1`, `cysto` → 0,3 sur « retient » ;
  4. `lift 1` sur « se contracte, remonte », flèche violette de contre-appui ;
  5. étude : deux piles de feuilles, pastille « grade C ».
- YouTube, second schéma **morphé du premier** (chapitre 1) : la ligne de
  l'hymen devient une règle verticale graduée en centimètres, 0 = hymen,
  les stades 1 à 4 s'y posent. Au chapitre 5, la règle se couche en ligne de
  parcours (pessaire + rééducation → réévaluation → avis chirurgical).
- « Schéma simplifié » en légende. Pudeur : aucun dessin réaliste de la pose
  du pessaire ni d'un geste endocavitaire.

## Messages par profession (sans prendre parti)

- **Commun** : la recommandation s'adresse à tous ; la rééducation du
  prolapsus est réalisée par le kinésithérapeute ou la sage-femme (article ;
  texte HAS non relu sur ce point). Vérifier qu'un pessaire a été proposé
  fait partie de l'information de la patiente.
- **Pose du pessaire** : les textes réglementaires (prescription, pose,
  LPP) n'ont pas pu être lus. Les vidéos disent seulement : « si vous
  n'êtes pas formé à la pose, informez et orientez vers un professionnel qui
  l'est ». Voir question ouverte 1.
- **Sages-femmes** : en post-partum, la RPC CNGOF de 2015 ne recommande pas
  la rééducation pour traiter ou prévenir un prolapsus (grade C) ; elle est
  antérieure à la HAS 2021, qui ne fait pas d'exception post-partum dans les
  extraits lus. Dit dans le YouTube, sans trancher.
- **Kinésithérapeutes** : l'article mentionne une cotation « AMK 8 » et un
  bilan diagnostic kinésithérapique ; non vérifiés, non repris.

## Niveau de preuve et limites (à dire à voix haute)

| affirmation | type d'étude | certitude |
|---|---|---|
| Pessaire proposé à toute patiente symptomatique | recommandation HAS 2021 | grade C (faible niveau de preuve) |
| Rééducation en première intention si prolapsus modéré | recommandation HAS 2021 | grade C ; « stade < 3 » en accord d'experts |
| Laser, radiofréquence : pas de donnée | HAS 2021 | accord d'experts |
| Pessaire seul contre rien ou contre rééducation | revue Cochrane, 4 essais, 478 femmes (Bugge 2020) | incertain, certitude très faible à faible |
| Pessaire + rééducation > rééducation seule | 1 ECR, 276 femmes (Cheung 2016), repris par Bugge 2020 | modérée (GRADE) ; patientes non aveugles |
| Rééducation : moins de symptômes à 12 mois | ECR, 447 femmes, stades I à III (POPPY 2014) | évaluateurs aveugles ; écart modeste ; 34 % de perdues de vue au questionnaire à 12 mois |
| Rééducation : un stade gagné chez 19 % contre 8 % | ECR, 109 femmes (Braekken 2010) | évaluateurs aveugles, petit effectif |
| Prolapsus léger après 55 ans : gain sous le seuil clinique | ECR, 287 femmes (Wiegersma 2014) | soins primaires néerlandais |
| Près d'une sur quatre passe du pessaire à la chirurgie | cohorte prospective, 539 femmes (PEOPLE 2022) | non randomisée |
| Rééducation péri-opératoire sans effet ajouté | revue d'experts IUC, 9 ECR sur 10 (Bø 2022) | pas de GRADE |
| Post-partum : pas de rééducation pour traiter ou prévenir un prolapsus | RPC CNGOF 2015 | grade C |
| Mesures hygiéno-diététiques | HAS 2021, argumentaire | peu de données solides (grade non lu) |

Ce qu'on ne sait pas : l'effet à long terme de la rééducation ; la durée et
le nombre de séances optimaux (aucun chiffre vérifié) ; la comparaison
directe pessaire contre rééducation au-delà d'un an ; les résultats selon
le compartiment.

## Points de vigilance

- **Après chirurgie avec prothèse** : douleur pelvienne, dyspareunie →
  signaler au chirurgien avant toute rééducation (raisonnement clinique ; la
  HAS 2023 traite ces complications, contenu non relu).
- **En pratique** (raisonnement clinique, non sourcé, gardé hors voix) :
  prolapsus extériorisé avec plaie ou saignement, rétention urinaire,
  symptômes nouveaux sous pessaire (saignement, pertes malodorantes,
  douleur) → médecin.
- **Ne pas promettre** que la rééducation empêchera ou fera disparaître un
  prolapsus : effets modestes, pas de prévention primaire démontrée
  (Bø 2022).
- **Information de la patiente** : la décision (pessaire, rééducation, les
  deux) se prend avec elle ; tracer l'information donnée.

## Écarts avec l'article

Signalés, pas corrigés en silence. Les textes vidéo ne reprennent pas ces
formulations.

1. **Tableau par stade et arbre décisionnel contredisent la HAS.** La HAS
   recommande le pessaire « quels que soient leur âge et le stade ». Or
   l'article propose, au stade 1, « rééducation en 1re intention,
   pessaire si gêne persistante » ; au stade 4, « pessaire si refus ou
   contre-indication chirurgicale » ; et dans l'arbre, « stade 3 ou plus
   symptomatique → orientation chirurgicale ». Ce sont des positions de
   l'autrice, pas la recommandation.
2. **Place de la rééducation durcie.** L'article écrit que la rééducation
   seule « s'éloigne des textes » et n'est qu'« un complément ou une
   alternative choisie en cas de refus ». La HAS la recommande en première
   intention dans le prolapsus modéré (grade C), au même rang que le
   pessaire, seule ou associée.
3. **« Stade 3 dans certains cas sélectionnés et en association au
   pessaire »** : non retrouvé dans les extraits HAS (« stade < 3 », AE).
4. **Grades absents, niveau de preuve surestimé.** L'article ne donne aucun
   grade et affirme que ces textes alignent la pratique « sur un niveau de
   preuves EBM rigoureux ». Les deux recommandations centrales sont de
   grade C ; le stade < 3 et le laser ou la radiofréquence relèvent de
   l'accord d'experts.
5. **Citation recomposée.** « Pas d'intérêt démontré de l'électrostimulation
   à domicile, du laser ou de la radiofréquence » n'est pas une phrase de la
   HAS : il y a deux énoncés distincts (laser et radiofréquence : « aucune
   donnée permettant de recommander… », AE ; électrostimulation à domicile :
   non recommandée faute de données).
6. **Citation HAS non retrouvée** : « La rééducation périnéale améliore les
   symptômes du prolapsus (sensation de pesanteur pelvienne), les symptômes
   associés… ». Peut-être dans l'argumentaire ; non vérifiable ici.
7. **Fernandes 2025 mal citée.** Titre exact : « Pelvic floor muscle
   training with feedback or biofeedback for urinary incontinence in
   women ». La revue porte sur l'incontinence urinaire, pas le prolapsus,
   et ne « confirme » pas une utilité pour l'apprentissage moteur (seule
   la satisfaction est peut-être meilleure, certitude faible).
8. **Rééducation péri-opératoire.** L'article prévoit 3 à 5 séances
   pré-opératoires et une reprise à 6 à 8 semaines, et parle de
   « rééducation péri-opératoire » au stade 4. La revue IUC 2022 (Bø) ne
   trouve pas d'effet ajouté dans 9 ECR sur 10. Les durées ne sont pas
   sourcées.
9. **« 10 à 15 séances » (HAS 2000)** : chiffre non retrouvé ; le texte
   ANAES 2000 porte sur l'incontinence urinaire, et le renvoi de la HAS 2021
   vers ce texte n'est pas vérifié. Le seul chiffre trouvé (« dix à vingt
   séances ») vient de la synthèse ANAES post-partum 2002. De même, les
   protocoles par stade (10 séances au stade 1, 15 au stade 2, dosages des
   contractions, réévaluation à la 5e ou à la 7e séance) n'ont pas de
   source.
10. **CNGOF 2015 résumé de façon incomplète.** La RPC dit que la rééducation
    post-partum n'est recommandée ni pour **traiter** ni pour prévenir un
    prolapsus (grade C). La formule « pas de rééducation chez la femme
    asymptomatique » concerne, dans la RPC, l'incontinence urinaire ou
    anale (accord professionnel). Référence publiée : Sénat et al., 2016.
11. **POP-Q.** Approuvé par l'ICS, l'AUGS et la Society of Gynecologic
    Surgeons (pas l'ICS seule) ; six points plus trois mesures (gh, pb,
    tvl) ; la colonne « Clinique » du tableau par stade n'a pas de source,
    et les symptômes sont mal corrélés au stade (Persu 2011).
12. **« La RBP HAS la plus récente couvrant le champ pelvi-périnéal » en
    2026** : contredit par l'article lui-même (HAS 2023, même champ).
13. **HAS 2023** : « impose », « parcours spécialisé obligatoire »,
    « traçabilité » : contenu non lu ; une recommandation de bonne pratique
    n'« impose » pas au sens réglementaire. À vérifier.
14. **Pose du pessaire par le kinésithérapeute** « en cours de
    clarification » ; sage-femme « compétence inscrite dans le décret
    d'acte » : non vérifié (voir sources, n° 20).
15. **Suivi « au minimum semestriel »** : non retrouvé ; un résumé de la HAS
    mentionne une première consultation 2 à 6 semaines après la pose.
16. **Chirurgie** (promontofixation cœlioscopique « référence », voie
    vaginale autologue pour la rectocèle) : non vérifiable, non reprise.
17. **Note de cadrage HAS IUE avril 2026** : introuvable depuis cet
    environnement.
18. **Vignette Marion** : chiffres de cas (PFDI-20, PERFECT, diastase
    « 2,5 doigts non pathologique ») sans source ; coquille « patientèle des
    exercices » ; produits commerciaux nommés (Perifit). Seul le portrait de
    la patiente (52 ans, 3 enfants, boule le soir) est repris dans
    l'ouverture, présenté comme une situation, sans chiffre de bilan.

## CTA

- Réel : « Enregistrez-le » + l'article Hey Lilie.
- YouTube : formation **Pratique à la pose de pessaires** (Sandrine Galliac
  Alanbari, 7 h sur 1 jour, Paris, 275 €, Gyn&Cube offert, financement FIFPL
  **kinés uniquement**) + article en description.

## Choix de la rédaction (mode autonome)

- Question centrée sur « rééducation ou pessaire » plutôt que sur « que dit
  la HAS 2021 » (sujet, pas question).
- « À retenir » aligné sur le texte HAS (deux premières intentions), pas sur
  la lecture plus restrictive de l'article.
- Grade C dit à voix haute dans les deux formats.
- Aucune phrase sur qui peut poser un pessaire (textes non lus).
- « Haute Autorité de santé » toujours dite en entier dans la voix (pas de
  sigle « HAS » prononcé).
- Typographie : espaces simples avant `? ! : ;` dans les fichiers, comme
  dans `sujets/coccygodynie/` ; insécables à poser à l'affichage.

## Questions ouvertes pour l'utilisateur

1. **CTA formation pessaire** : la formation s'adresse aussi aux kinés
   (financement FIFPL kinés). Le droit du kiné à poser un pessaire n'a pas
   pu être vérifié (Code de la santé publique, arrêtés, LPP non lus). Garder
   ce CTA tel quel, ou ajouter une mention « selon votre champ de
   compétence » ?
2. **Textes HAS lus de seconde main** : autoriser `www.has-sante.fr` dans
   les réglages réseau pour relire mot pour mot les grades (pessaire C,
   rééducation C, stade < 3 AE, laser AE) avant le film, ou valider en
   l'état ?
3. **Écarts 1, 2, 8 et 9** : faire corriger l'article (tableau par stade,
   place de la rééducation, protocole péri-opératoire, nombre de séances)
   avant la publication des vidéos, pour que description et article disent
   la même chose ?
4. **Ligne CNGOF post-partum** dans le YouTube : utile pour les sages-femmes,
   mais elle introduit une nuance (post-partum) que l'utilisatrice pourrait
   juger hors sujet. Garder ou couper ?
5. **Relecture indépendante** (gynécologue, urogynécologue, autre kiné ou
   sage-femme) : possible avant le film ? L'article est signé par la
   formatrice de la formation mise en avant.
6. **Pièce `pessary`** à ajouter à `HLA.pelvis` : d'accord pour que le
   réalisateur l'ajoute à la bibliothèque (planche de contrôle à valider) ?
