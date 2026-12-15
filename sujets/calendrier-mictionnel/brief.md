# Brief — Calendrier mictionnel

Source : article Hey Lilie « Calendrier mictionnel : modèle, remplissage et
interprétation en rééducation », Sandrine Galliac Alanbari
(https://www.hey-lilie.fr/calendrier-mictionnel-modele-remplissage-et-interpretation-en-reeducation/),
d'après *Rééducation périnéale féminine*, 2e éd., Dunod, 2026, chapitre 9.
Relecteur·rice : non indiqué·e dans l'article.

## La question

« Face au calendrier mictionnel de votre patiente, que lire en premier ? »

## La réponse (= « À retenir », identique dans les deux formats)

« Lisez le calendrier mictionnel dans l'ordre : d'abord ce que la patiente
boit, puis le volume de chaque miction, puis ce qui précède chaque fuite. »

Condition préalable, développée seulement dans le YouTube : un calendrier
n'est lisible que si la consigne a été donnée en séance (première ligne
remplie avec la patiente).

## Chaîne causale

1. Le nombre de mictions, seul, ne permet pas de conclure : il dépend de ce
   que la patiente boit.
2. Les boissons d'abord : quantité (repère du livre ≈ 1,5 L/j à 20 °C), répartition,
   nature (excitants vésicaux cités par le livre). Si elles sont excessives
   ou irrégulières, on les corrige avant de conclure.
3. Le volume de chaque miction ensuite : gros volumes = la vessie se remplit
   et se vide normalement ; petits volumes répétés précédés d'urgenturies =
   la vessie donne le signal avant d'être pleine (orientation hyperactivité
   vésicale).
4. Ce qui précède chaque fuite : effort (toux, marche, port de charge) sans
   urgenturie = orientation incontinence urinaire d'effort ; urgenturie juste
   avant = fuite par impériosité.
5. Le calendrier oriente, il ne diagnostique pas ; refait dans les mêmes
   conditions, il mesure les progrès.

## Schéma proposé

Pas de schéma existant dans `references/schemas.md` pour une feuille de
relevé : c'est un schéma de **séquence + quantité** (§ 1 du fichier).
Proposition, à valider par les réalisateurs :

- **Le monde** : une feuille de calendrier mictionnel stylisée (colonnes
  Heure, Miction (ml), Urgenturie 0 à 3, Fuite 0 à 3 + circonstance, Boissons,
  Remarques, d'après le modèle de l'article) qui se remplit ligne à ligne.
- **La jauge** : une vessie simplifiée à côté de la feuille (pas besoin de
  `HLA.pelvis` en entier ; la partie `bladder` seule, ou une jauge dessinée)
  dont le niveau `fill` monte entre deux lignes et retombe à chaque miction.
  Le niveau atteint au moment de la miction = la valeur de la colonne volume.
- **États** :
  - `fill` 0 → 1 (remplissage) puis retour à 0 (miction) ;
  - `seuil` : hauteur à laquelle s'allume l'urgenturie (ambre) ;
  - `ligne` : la ligne de la feuille surlignée (violet = ce qu'on lit,
    gris = le reste) ;
  - `colonne` : la colonne mise en avant (boissons → volumes → circonstance),
    c'est l'ordre de lecture de « À retenir ».
- **Réel** : deux calendriers rejoués sur le même plan (procédé « rewind »,
  schéma « failure vs normal ») : même compteur « 8 mictions », jauge qui
  monte haut (calendrier A, gros volumes, beaucoup de boissons) puis jauge
  qui s'arrête bas avec urgenturie ambre (calendrier B).
- **YouTube** : la feuille sert de fil rouge ; chapitre 3 = trois colonnes
  allumées l'une après l'autre ; chapitre 4 = quatre mini-feuilles
  (profils) ; chapitre 6 = deux feuilles côte à côte (avant / après).

Recoupement visuel à éviter : la vidéo `vessie-hyperactive` a déjà une scène
`courbe` (remplissage mis bout à bout en courbe, « une miction toutes les
heures »). Ici, préférer la feuille + jauge, pas une courbe temporelle.

## Recoupements avec `videos/vessie-hyperactive/`

La vidéo publiée contient deux scènes sur le calendrier (`calendrier`,
`courbe`) :

- déjà dit là-bas : 2 à 4 jours de 24 h nuit comprise, 3 jours dans les
  essais récents ; contenu des colonnes (heure, volume, urgenturie 0 à 3,
  fuite et circonstance, boissons) ; quatre repères (nombre, volume moyen et
  maximal, apports, déclencheurs de l'urgence) ; mictions de précaution ;
  calendrier refait régulièrement ; repère 1,5 L.
- **angle neuf ici** : le calendrier comme *instrument de mesure* (fiabilité,
  limites, pourquoi 3 jours), la *consigne* à donner (feuille du lever au
  lever, verre mesureur, codes de circonstance, équivalences de boissons,
  première ligne en séance), l'*ordre de lecture* boissons → volumes →
  circonstances, la lecture par *profils* (pas seulement l'hyperactivité
  vésicale), les *erreurs* de remplissage et de lecture, la *comparaison*
  de deux calendriers pour le suivi.
- Le protocole par paliers (10 à 15 min) n'est **pas** redétaillé : le
  YouTube renvoie à la vidéo vessie hyperactive.
- **Divergence à trancher** : l'article (d'après le livre) écrit « en 4 à 5
  semaines, la fréquence mictionnelle redevient généralement normale » ; la
  vidéo vessie hyperactive dit « aucune étude ne donne de délai de
  normalisation ». Ce délai n'apparaît donc pas dans les textes ci-dessous.
- **Divergence de nuance** : la vidéo vessie hyperactive dit que « les listes
  d'aliments irritants ne reposent pas sur des données cohérentes » ; le
  livre cite café, thé, vin blanc et champagne comme excitants vésicaux. Les
  textes ci-dessous attribuent la liste au livre (« le livre cite… ») sans
  la présenter comme prouvée.

## Messages clés par profession

- Kinésithérapeutes et sages-femmes : le calendrier, sa consigne et sa
  lecture sont communs aux deux professions.
- Bandelette urinaire au cabinet : possible pour les deux.
- Examen cytobactériologique des urines : prescrit par le médecin pour le ou
  la kinésithérapeute ; pour la sage-femme, la prescription dépend de son
  champ réglementaire (à confirmer, voir questions ouvertes). Le texte reste
  neutre : « prescrit selon les règles de votre profession ».
- Signaux d'alerte → avis médical, quelle que soit la profession.

## Niveau de preuve et limites

- Fiabilité du calendrier de 3 jours chez la femme : étude transversale
  prospective multicentrique (Jimenez-Cidre 2015, 14 unités, 136 femmes
  incluses, 110 avec test et retest). Bonne faisabilité, reproductibilité
  test-retest correcte (CCI 0,67 à 0,92), corrélation modérée aux
  questionnaires (0,4 à 0,6). **Limites** : concordance inter-observateurs
  faible pour le nombre d'urgenturies (CCI 0,45) et le volume maximal de jour
  (0,29) ; population de consultations d'urologie fonctionnelle, pas de
  cabinet de rééducation.
- Durée de 3 jours : Bright 2014 (calendrier ICIQ, 264 patients hommes et
  femmes) : le 3 jours explique au moins 94 % de la variance du 4 jours ;
  concordance faible entre urgenturie notée au calendrier et questionnaire
  ou urodynamique ; sensibilité au changement testée seulement en pilote.
- Pad test : seul le test d'une heure est standardisé (module ICS, Krhut
  2014, revue narrative / consensus de groupe de travail, pas d'ECR).
- Repères (1,5 L, 3 h, 5 à 7 mictions, excitants vésicaux, mictions de
  précaution) : avis d'expert / ouvrage, pas d'essai.
- Profils typiques : orientation clinique du livre, pas un algorithme
  validé ; le calendrier ne pose pas de diagnostic.
- Chapitre « erreurs fréquentes » : raisonnement clinique, formulé comme tel
  (« en pratique… »), sauf la consigne de ne pas réduire les boissons
  (livre).

## Points de vigilance (réorientation)

- Hématurie, signes d'infection, résidu suspect : avis médical (livre).
- Avant de rééduquer une urgenturie : éliminer infection, pathologie
  vésicale ou neurologique ; bandelette au cabinet, examen
  cytobactériologique des urines si douteuse (livre).
- Mictions nocturnes nombreuses et de gros volume : en pratique, évoquer une
  production d'urine nocturne excessive (polyurie nocturne, terminologie ICS
  2019) plutôt qu'un problème vésical, et réorienter. Formulé comme
  raisonnement clinique dans le texte.
- Ne pas faire réduire les boissons pour « moins fuir » (risque
  d'infection, livre).

## CTA

- Réel : « Le modèle de feuille et la consigne sont dans l'article Hey Lilie :
  enregistrez ce réel pour votre prochain bilan. »
- YouTube : article (modèle de feuille) + formation « Rééducation périnéale
  féminine : les essentiels » (28 h, niveau 1).
- Prononciation : « Hey Lilie » dans la voix, comme dans la vidéo vessie
  hyperactive.

## Questions ouvertes pour l'utilisateur

1. Délai « 4 à 5 semaines » du livre : le citer comme observation clinique
   de l'autrice, ou le laisser de côté (choix actuel, cohérent avec la vidéo
   vessie hyperactive) ?
2. Prescription de l'examen cytobactériologique des urines par la
   sage-femme : souhaitez-vous une formulation plus précise que « selon les
   règles de votre profession » ? Je n'ai pas vérifié le texte
   réglementaire.
3. Exemple chiffré du réel (« huit mictions par jour ») : exemple fictif,
   pas un cas réel ni une donnée. Le mettre à l'écran avec la mention
   « exemple » ?
4. Le modèle de feuille sera-t-il téléchargeable (PDF) depuis l'article ? Si
   oui, le CTA peut le dire.
5. Lien de la formation à insérer dans la description YouTube.
6. Relecteur·rice de l'article : aucun·e indiqué·e. Y en a-t-il un·e à
   créditer ?
