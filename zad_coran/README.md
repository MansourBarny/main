# zad_coran — reels « زادك للآخرة »

Reels islamiques animés pour Instagram et TikTok ([@zad_coran](https://www.instagram.com/zad_coran/)) : fond crème, titres bordeaux, sous-titres arabes mot par mot, illustrations flat sans visages. Le Prophète ﷺ et les autres prophètes n'y apparaissent que sous forme de lumière (نور).

## Contenu

| Dossier | Contenu |
|---|---|
| `reels/` | les vidéos finales 1080×1920, 30 i/s, H.264 + AAC |
| `covers/` | la couverture de chaque reel (première image) |
| `profile/` | les photos de profil (`avatar_warm.png` recommandée) |
| `publication.md` | légendes, hashtags et planning de publication |
| `memory/` | les notes de mémoire de Claude (préférences, règles, contraintes) |
| `engine/` | le moteur qui fabrique les reels (voir ci-dessous) |

## Reels

| Fichier | Histoire | Durée |
|---|---|---|
| `reel1_burda.mp4` | البُردة — كان لا يردّ سائلاً | 2:20 |
| `reel2_isra_p1.mp4` | لماذا ربط النبي ﷺ البُراق؟ — Part 1 | 1:56 |
| `reel2_isra_p2.mp4` | رسالة من إبراهيم إلى أمّتك — Part 2 | 1:48 |
| `reel3_omar_p1.mp4` … `p4` | كيف أسلم عمر بن الخطاب؟ — Part 1 à 4 | ~2:00–2:23 |

## Moteur (`engine/`)

1. **Transcription** : `transcribe_cpp.ps1` (whisper.cpp large-v3-turbo) produit les mots horodatés.
2. **Définition du reel** : `reelN.py` contient le texte corrigé, le découpage en parties et les scènes. `build.py` aligne le texte corrigé sur les horodatages, `scenes.py` fournit les modèles de scènes.
3. **Préparation** : `prep.py` dessine les calques (SVG de `kit.js`) et les textes avec Chrome (Playwright).
4. **Rendu** : `render.py` anime les calques (Python/PIL/OpenCV) et encode avec FFmpeg.

```
python engine/reel1.py
python engine/prep.py work/reel1_burda.json
python engine/render.py reel1_burda
```

Les audios sources ne sont pas inclus dans ce dépôt.
