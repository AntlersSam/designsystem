# Hey Lilie — production vidéo

Contenus pédagogiques Hey Lilie pour **kinésithérapeutes et sages-femmes**
(rééducation périnéale), produits par une petite équipe d'agents. La session
principale est l'**orchestrateur** : elle répartit le travail, fait valider
par l'utilisateur, et garde pour elle tout ce qui coûte ou se partage (voix et
musique ElevenLabs, rendus, commits).

## L'équipe (`.claude/agents/`)

| agent | rôle | écrit dans |
|---|---|---|
| `hl-redaction` | angle, sources vérifiées, textes de voix off des deux formats | `sujets/<slug>/` |
| `hl-reel` | réel Instagram 9:16, 60 à 90 s (aussi TikTok, Shorts) | `videos/<slug>-reel/` |
| `hl-youtube` | vidéo YouTube 16:9, 4 à 7 min, structure Vox | `videos/<slug>-youtube/` |
| `hl-publication` | fiche YouTube, miniature, légende et couverture du réel, liens hey-lilie.fr vérifiés | `sujets/<slug>/publication/` |
| `hl-verification` | contrôle image par image (chevauchements, coupures, zones sûres, typo, fidélité au texte et au lexique, son), corrige la mise en page, verdict OK / À CORRIGER | le dossier du film (mise en page seulement) |

Les deux réalisateurs s'appuient sur le skill `hey-lilie-motion` et le design
system Hey Lilie (Claude Design). Les films déjà faits gardent leur dossier
(`videos/fuites-effort/`, `videos/vessie-hyperactive/`…).

## Le circuit d'un sujet

1. **Rédaction** : lancer `hl-redaction` avec le sujet (article collé, lien,
   étude, thème). Il livre `brief.md`, `sources.md`, `reel.md`, `youtube.md`.
2. **Validation 1 (utilisateur)** : question, réponse, textes, références non
   vérifiées. Les corrections repartent au même agent (SendMessage).
3. **Réalisation en parallèle** : lancer `hl-reel` et `hl-youtube` dans le
   même message, en arrière-plan, chacun sur son dossier. Voix provisoire.
4. **Validation 2 (utilisateur)** : planches contact, storyboard ou liste de
   plans, pilote YouTube. Une demande de changement de texte remontée par un
   réalisateur repasse par `hl-redaction`, puis par l'utilisateur.
5. **Voix, musique, rendu (orchestrateur)** : voix Perle `eleven_v4` via
   ElevenLabs (2 prises par clip, 4 pour l'accroche), `vo.py fetch/pick`,
   `build.py`, QA de nouveau ; **`hl-verification` passe maquette** (un
   agent par film, en parallèle) ; musique et effets ; rendu (2 au maximum en
   même temps), `mix.py`, **`hl-verification` passe final** sur le fichier
   mixé ; envoi seulement sur verdict OK. Tout film corrigé puis re-rendu
   repasse en vérification finale.
6. **Publication préparée** : lancer `hl-publication` sur le sujet (fiche
   YouTube, miniatures, légende Instagram, liens). L'orchestrateur dépose
   vidéos, miniatures et fiches dans le dossier Dropbox `/YouTube/<slug>/`.
   La mise en ligne reste humaine.
7. **Commit** film par film sur la branche de travail, PR mise à jour.

Plusieurs sujets à la fois : voir
`.claude/skills/hey-lilie-motion/references/parallel.md`.

## Règles communes

- Registre entre pairs, vouvoiement, vocabulaire clinique exact ; jamais un
  avis médical, jamais un contenu destiné aux patientes.
- Toute affirmation a une source ; niveau de preuve et limites dits.
- Ordre des sources : d'abord le livre de Sandrine Galliac Alanbari
  (*Rééducation périnéale féminine*, Dunod) pour les termes et le
  vocabulaire, puis les guides et recommandations, puis PubMed. Le texte du
  livre est privé (`sujets/_sources-privees/livre/`, gitignoré).
- Typographie française : espace insécable avant `? ! : ;`, guillemets « »,
  casse de phrase.
- Polices Neue Haas sous licence : jamais committées (`.gitignore`).
- Les vidéos rendues (`out/`) ne sont pas versionnées.

## Veille du blog

Une tâche programmée scanne chaque lundi le blog Hey Lilie
(`python3 tools/scan_blog.py`, sitemap des articles). L'index
`sujets/blog-index.json` garde chaque article et son statut : `catalogue`
(article existant, non prévu), `nouveau` (trouvé par un scan, texte extrait
dans `sujets/<slug>/article.md`), `en-cours`, `fait`. Pour un article
`nouveau`, l'orchestrateur lance `hl-redaction` puis présente le dossier à la
validation 1 ; un article `en-cours` ou `fait` mis à jour sur le blog est
signalé, sans rien relancer. Puiser dans le `catalogue` se fait à la demande.
