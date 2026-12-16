# Diastasis : faut-il interdire les abdominaux ? — variante « trait dessiné »

Réel 9:16, 76,0 s, voix Perle finale (`engine: file`, tempo 1,05), mêmes clips
et même découpage que `videos/diastasis-grands-droits-reel/`. Seule la mise en
scène change : line art dessiné en direct (`stroke-dashoffset`), un seul trait
deep `#290a5c`, violet réservé aux accents (l'écart, les flèches, les chiffres),
annotations en NHG 400 légèrement inclinées, écrites de gauche à droite. Pas de
main : une simple pointe (point deep) au bout du trait. Une caméra continue
(un seul tween, clés interpolées en cubique monotone) suit la pointe ; aucune
coupe, chaque dessin s'efface (le trait repart de son début) ou se transforme.

Code : `assets/hl-trait.js` (TR : write/erase, label, caméra, paroi au trait
reprise de la géométrie de `hl-paroi.js`, silhouette schématique), `index.html`.

| temps | titre | dessin / état | mouvement |
|---|---|---|---|
| 0 – 7,0 | « Deux doigts d'écart, » → « et plus d'abdominaux. » → « Interdire les abdominaux ? » | double flèche violette sous « d'écart » ; sur « diastasis » la pointe trace les deux grands droits écartés, la ligne blanche, la cote violette | gros plan 1,45, petit panoramique qui suit la pointe |
| 7,4 – 12,2 | Reliés par la ligne blanche | rewind gap 1 → 0, la peau se trace d'un bord à l'autre, couches latérales, « grand droit » ×2, « ligne blanche » | recul à 1,0 en suivant la peau |
| 12,4 – 18,8 | La ligne blanche s'élargit | ligne blanche amincie puis élargie, cote violette, « diastasis » | push-in 1,5 sur la ligne médiane |
| 19,4 – 25,0 | Sous la sonde → Ils se rapprochent | sonde + faisceau ; la pointe descend dessiner la silhouette allongée, « n = 38 » ; relevé de tête : tête et épaules se soulèvent, grands droits rapprochés, flèches violettes vers le milieu | descente vers la silhouette, puis plan large 0,9 |
| 25,2 – 30,0 | L'écart s'ouvre | rewind, rentrer de ventre (ventre creusé), « sous l'ombilic », transverse épaissi, flèches de traction violettes, l'écart s'ouvre | plan large tenu |
| 30,2 – 34,6 | Des effets immédiats | silhouette et sonde s'effacent, retour au repos ; Limite écrite | recadrage sur la paroi |
| 35,3 – 41,6 | Douze semaines de curl-ups | « n = 70 », fourche de randomisation, deux groupes (curl-ups / sans intervention), deux frises de 12 semaines, « 12 semaines » | panoramique vers le bas puis le long des frises |
| 41,9 – 46,4 | L'écart ne bouge pas → La force progresse | l'essai s'efface ; la cote pulse, « inchangé » ; grands droits épaissis, flèche violette « force » | remontée vers la paroi, 1,3 |
| 46,6 – 53,3 | (Limite) | Limite écrite en deux phrases | recul 1,0 |
| 53,9 – 60,6 | Suivre la fonction | coches Force / Bombement / Symptômes ; relevé bref, bombement de la ligne blanche (flèche violette), « en cm », la cote pâlit | léger push-in 1,15 |
| 61,3 – 69,0 | À retenir | le tableau s'efface ; « Les abdominaux ~~interdits~~ » (rature violette) / « Pas par le diastasis à lui seul. » ; « Rééduquer la force et le contrôle » / « Plus que l'écart en centimètres. » | — |
| 69,4 – 76,0 | fin | logo tracé puis rempli, signet tracé, « Enregistrez-le », « Bilan complet et références : l'article Hey Lilie » | — |

Choix : pas de vague violette à « À retenir » (le violet reste un accent dans
ce format) ; le groupe témoin est étiqueté « sans intervention » (Gluppe 2023 :
contre aucune intervention, source 11 de `sources.md`), sans effectif par bras.
