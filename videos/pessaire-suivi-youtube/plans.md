# Suivi d'un pessaire : liste de plans (YouTube 16:9)

Durée totale 6 min 30 s (389,7 s), voix provisoire (placeholder, tempo 1,1).
Les temps viennent de `script.json` après `build.py`. Ils bougeront avec la voix
Perle, mais chaque plan est calé sur un mot (`cue`) et suivra.

Monde de 8 planches côte à côte (1600 px chacune), la caméra passe de l'une à
l'autre (`go`) et revient sur une planche déjà vue au lieu de la redessiner :

| planche | schéma | états / variables |
|---|---|---|
| 0 | coupe sagittale `HLA.pelvis` (extension du film prolapsus), pessaire anneau en place | `cysto`, `hold`, `pessary`, focus, anneau pulsé |
| 1 | frise du calendrier (pose → 18 mois) + frise serrée violet profond | stations, rupture « suivi interrompu » (rembobinage au ch. 3) |
| 2 | escalier à trois niveaux (gris, violet doux, violet profond) | signes / conduite par niveau |
| 3 | parcours de soins domicile → établissement | `PC {px, tA, sB, okB, lt}` : fil qui casse, relais « ? », courrier, fiche |
| 4 | coupe de l'épithélium vaginal | `MQ {troph, moist, glyco, lacto, flora, pes, press, rub, ero, bleed…}` |
| 5 | protocole en trois phases + précautions | phases, pastilles, lignes d'avis |
| 6 | essai : 420 feuilles, 2 bras | compteur, répartition |
| 7 | résultats : barres poursuite + effets indésirables | zoom érosions, note Limite |

Violet = le sujet ; violet profond = problème, alerte (pas d'ambre : le design
system n'a qu'un accent). Aucune image du guide n'est reprise : tout est
redessiné en SVG.

Format des lignes : n° · temps · idée · objet mis en avant · mouvement.

## Ouverture à froid

1. 0,3 · « Elle a 82 ans. » · ligne plein cadre · montée sur le mot
2. 3,5 · elle entre en maison de retraite ; rien dans le dossier · deux lignes, « rien » marqué, dernière ligne violet profond · montée ligne à ligne
3. 9,0 · le guide en fait l'origine des complications graves · pastille « Guide pratique du pessaire · p. 34 » + titre · bascule des lignes
4. 14,2 · la question · iris sur la coupe sagittale, titre « Porter un pessaire : que surveiller ? », étiquette « Pessaire » · iris, marqueur sur « surveiller »

## Marque et sommaire

5. 17,8 · carton de marque · logo + pastille « Suivi d'un pessaire » · volet circulaire, montée → coup, `@music` bloc 2
6. 20,4 · cinq étapes · sommaire 01 à 05 · lignes qui montent sur leurs mots

## Chapitre 01 · Le calendrier (carton 30,0)

7. 32,6 · premier contrôle à 7–10 jours · frise : Pose (J0) puis station 7–10 j · tracé de l'axe, station qui pulse sur « pose »
8. 38,5 · 1 mois, puis 3 mois · stations 2 et 3 · entrées sur les mots
9. 42,8 · tous les 6 mois si bonne tolérance · stations 6 / 12 / 18 mois, « tous les 6 mois » · tracé de la suite de l'axe
10. 48,2 · autonome sans symptôme : une fois par an · 12 mois en violet plein, 6 et 18 mois estompés, pastille · estompage + pastille
11. 54,6 · suivi rapproché toutes les 6 à 8 semaines · seconde frise violet profond, 14 points · tracé + points en cascade, frise du haut estompée
12. 62,1 · surtout sans gestion autonome du retrait · pastille sous la frise · entrée
13. 67,9 · cinq objectifs à chaque visite · retour sur la coupe sagittale, liste à droite 1 → 5 · panoramique vers la planche 0, items sur leurs mots
14. 80,9 · repère du livre : changer le cube tous les 2 à 3 ans · item « + » distinct, mention du livre en sur-titre · entrée
15. 87,2 · limite : repère de pratique non validé · note « Limite », anneau qui pulse sur « validé », poussée lente sur l'anneau · note + poussée caméra

## Chapitre 02 · Trois niveaux de signes (carton 93,5)

16. 96,1 · trois niveaux · escalier gris / violet doux / violet profond · marches qui montent
17. 99,9 · niveau 1 : sécrétions, odeur, irritation · marche 1 éclairée, liste au-dessus · items sur leurs mots
18. 108,4 · conduite : nettoyage, lubrification, œstrogène local · signes remplacés par la conduite (violet) · bascule de liste
19. 116,3 · pas forcément de retrait · ligne noire, le reste estompé · estompage
20. 119,6 · niveau 2 : douleurs, infection, érosions, saignements, troubles · marche 2 éclairée · items sur leurs mots
21. 137,0 · examen approfondi, arrêt temporaire · conduite niveau 2 · bascule de liste
22. 141,7 · parfois traitement local ou autre modèle · troisième ligne, les deux premières estompées sur « traitement » · entrée + estompage
23. 146,7 · niveau 3 : incarcéré, fistules · marche 3 violet profond · items
24. 154,0 · grêle, impact fécal, pyélonéphrite ; fréquence non chiffrée · liste complète + légende · items + légende sur « aussi »

## Chapitre 03 · Le suivi perdu (carton 160,8)

25. 163,4 · cause commune : un suivi interrompu · rembobinage sur la frise, rupture « // » après 3 mois, « suivi interrompu » · panoramique arrière, estompage de la suite
26. 169,0 · quand le fil se rompt · parcours domicile → établissement, fil vers « Qui a posé le pessaire » qui casse · le fil casse, la patiente glisse vers l'établissement
27. 175,5 · relais qui ne se fait pas · nœud « Équipe qui prend le relais », fil pointillé « ? » · pastilles des quatre situations
28. 178,7 · trois facteurs de risque · facteurs 1, 2, 3 en bas, chaque facteur précédent estompé · entrées, nœuds qui pulsent sur « changement »
29. 199,0 · retour à domicile · la patiente revient vers le domicile, le fil reste rompu · déplacement
30. 201,6 · la parade : un courrier explicite · fil A → B tracé, enveloppe qui voyage, « ? » remplacé · tracé + trajet de l'enveloppe
31. 210,0 · dans le dossier · fiche de transmission : type, date de mise en place, modalités · lignes sur leurs mots

## Chapitre 04 · La muqueuse sans œstrogènes (carton 216,5)

32. 219,1 · à la ménopause, l'épithélium s'amincit · coupe de l'épithélium trophique → mince · changement d'état sur « amincit », colonne 4 items
33. 227,3 · moins de glycogène, microbiote modifié · points de glycogène qui s'éteignent, lactobacilles qui s'effacent · état `glyco`, `lacto`
34. 231,5 · frottement et appui du pessaire · anneau posé, flèches de frottement et d'appui · état `pes`, `rub`, `press`
35. 236,1 · infections, érosions, saignements · encoche d'érosion, gouttes · poussée sur l'anneau + colonne (zoom → lecture → retour)
36. 243,4 · d'abord réhydrater 15 jours à 1 mois · planche protocole, phase 1, pastille « Avis des auteurs » · panoramique, entrée de la phase
37. 250,7 · avis des auteurs : éviter les brûlures · ligne d'avis · entrée sur « avis » et « brûlures »
38. 257,1 · le livre : introduire le cube avec une crème aux œstrogènes · ligne « Livre de S. Galliac Alanbari » · entrée
39. 265,3 · puis œstrogènes locaux 2 à 3 semaines · phase 2 · entrée
40. 273,4 · entretien 1 à 2 fois par semaine, réévaluation · phase 3 violet plein, pastilles suivi / bénéfice-risque · entrée
41. 281,7 · cancer du sein hormonodépendant : l'oncologue · phases estompées, ligne de précaution · entrée
42. 287,3 · contre-indication ou refus · seconde ligne + trois pastilles · entrées sur leurs mots

## Chapitre 05 · Ce que montre un essai (carton 297,1)

43. 299,7 · la question · titre « Les œstrogènes locaux aident-ils ? », en-tête Zhou et al. 2025 sur « vraiment » · montée
44. 304,6 · 420 femmes, randomisé, double aveugle · pastilles, 420 feuilles, compteur · cascade des feuilles + compteur
45. 312,6 · crème d'œstrogènes conjugués contre placebo · feuilles réparties violet / gris, schéma d'administration · répartition
46. 321,4 · poursuite identique : 87,0 % contre 86,7 % · barres + différence 0,3 point (IC 95 %) · barres qui poussent
47. 329,2 · moins de pertes, d'érosions, de saignements · trois paires de barres · barres sur leurs mots
48. 335,9 · érosions : 1,9 % contre 6,9 % · zoom sur la ligne érosions, autres lignes estompées, placebo estompé puis rendu sur « contre » · zoom → lecture → retour
49. 345,0 · limite : un seul essai · note « Limite », barres estompées · note
50. 352,9 · moins de complications, pas plus de port · tout revient · retour à pleine opacité

## Retour, à retenir, fin

51. 360,9 · revenons à la patiente · coupe sagittale, anneau en violet · panoramique vers la planche 0
52. 364,5 · courrier, date de mise en place, calendrier · colonne de 3 items, étiquette « Pessaire », anneau qui pulse sur « visible » · entrées
53. 371,6 · à retenir · le violet déborde de l'anneau (takeover), 3 cartes : calendrier, trois niveaux, suivi continu · takeover, `@music` bloc 16
54. 381,9 · CTA · logo, « Guide pratique du pessaire, Hey Lilie × Gyneas » et la formation · montée

## Vérifications

- `npx --yes hyperframes@0.10.45 check .` : 0 erreur (2 avertissements de lint sans effet, 2 de contraste sur la marche 3 estompée volontairement).
- `qa.mjs .` : 0 erreur.
- Images toutes les 1,75 s relues (223 images, planches dans `.qa/planches/`).
