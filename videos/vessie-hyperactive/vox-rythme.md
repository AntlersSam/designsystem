# Rythme et structure d'une vidéo Vox, appliqués à « Vessie hyperactive »

## Ce que fait Vox

| Élément | Vox | Ici |
|---|---|---|
| Ouverture à froid | Une scène concrète + la question, dès les 5 premières secondes, avant tout générique | « Trois levers par nuit. Les toilettes repérées partout. » puis « Par quoi commencer ? » |
| Ident de marque | Un carton court juste après l'accroche | Carton violet Hey Lilie (logo empilé + pastille « Vessie hyperactive ») |
| Chapitres | Cartons plein écran numérotés, avec un coup musical, et la musique qui repart | 7 cartons (`Chapitre 01` à `05`, puis `En plus`) : volet circulaire, montée, coup, nouvelle section musicale |
| Densité | Une idée par plan, un changement visible toutes les 2 à 4 s, calé sur le mot | Surlignages, soulignés et entrées calés sur les mots de la voix ; plus aucun temps mort de plus de 3 s (vérifié par `check`) |
| Caméra | Le cadre bouge en permanence à travers un même « monde » | Panoramiques entre les tableaux, avec des courbes plus douces |
| Voix | Débit vif (~165–175 mots/min), respirations courtes | Voix accélérée de 8 % ; respirations de 1,75 s seulement avant un carton, sinon 0,45 s |
| Musique | Fond rythmé, électronique et percussif, autour de 100–110 BPM, coupé ou relancé aux chapitres ; silences et montées pour souligner | Nouveau fond à 103 BPM, relancé sur chaque carton ; montée + coup sur chaque chapitre |
| Fin | Retour à la question, la leçon en une phrase, carton de fin | « Mesurer, allonger, appuyer », puis le carton de la formation |

## Courbes d'animation

- Caméra : `cubic-bezier(0.6, 0, 0.3, 1)` (moins abrupte que 0.76/0.24, qui « strobait »).
- Entrées : courbe du design system `cubic-bezier(0.16, 1, 0.3, 1)`.
- Suppression des boucles de respiration et du grain : leurs micro-dérives sous le pixel produisaient des saccades une fois la vidéo encodée.
- Garde-fou : deux changements d'état qui se chevauchent sur un même schéma sont signalés (`state-jump`).
