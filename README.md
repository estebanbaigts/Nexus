# NEXUS — The Digital Universe

**🌐 Voir le site en ligne : [https://estebanbaigts.github.io/Nexus/](https://estebanbaigts.github.io/Nexus/)**

Site vitrine immersif : un seul univers 3D que l'on traverse au scroll, du titre au formulaire de contact.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + build dans dist/
```

## Principe

Les cinq secteurs sont **cinq mondes placés le long de l'axe −Z dans une même scène**. Le scroll ne change pas de page : il déplace la caméra le long d'une courbe Catmull-Rom qui relie une station par secteur.

| Secteur | Monde (z) | Ce que fait la caméra |
|---|---|---|
| 00 Intro | 0 | Travelling cinématique depuis le large, planète en lever de soleil |
| 01 Universe | −42 | Orbite autour du barycentre des 5 planètes, focus au clic |
| 02 Technologies | −85 | Spirale montante, les objets se matérialisent au scroll |
| 03 Experiments | −130 | Travelling latéral devant les 4 structures, focus au clic |
| 04 Contact | −176 | Scène vide, anneau d'horizon, étoiles atténuées |

```
scroll ─► Lenis ─► ScrollTrigger ─► live.travel[i] / live.inner[i] ─► CameraRig (useFrame)
                                     └► setUI({ section })        ─► HUD, panneaux React
souris ─► live.mouse ─► parallaxe caméra · raycasting R3F ─► hover / focus
```

- `travel[i]` : 0→1 pendant que le secteur i entre dans l'écran (vol entre deux mondes)
- `inner[i]` : 0→1 pendant que le secteur i est épinglé (exploration du monde)

## Arborescence

```
src/
  lib/
    store.ts      état UI (React, useSyncExternalStore) + valeurs live (lues à chaque frame, sans re-render)
    scroll.ts     Lenis + ScrollTrigger, mapping scroll → piste caméra
    device.ts     WebGL, tier (high/low), prefers-reduced-motion
    content.ts    planètes, technologies, expériences, contact (éditer ici)
  shaders/        GLSL : planète (fBm + dissolution), atmosphère, anneau, étoiles,
                  faisceaux volumétriques, hologramme, blob déplacé
  scene/
    Experience.tsx  Canvas unique, lumières, environnement, post-traitement
    CameraRig.tsx   vol, exploration, parallaxe, focus
    WorldGate.tsx   n'affiche un monde que lorsque la caméra est proche
    Planet.tsx, Starfield.tsx, Beam.tsx   briques réutilisables
    IntroWorld, UniverseWorld, TechWorld, ExperimentsWorld, ContactWorld
  ui/
    Loader, Hud, Sections, FocusPanel, ContactForm, Cursor, Fallback, reveal.ts
```

## Performances et accessibilité

- **Chargement** : le bundle 3D est chargé en `lazy`. Le loader affiche les vraies étapes (contexte WebGL, compilation des shaders via `gl.compile`, calibrage, polices) et ne se lève qu'une fois tout compilé, pour une intro sans saccade.
- **Tier `low`** (tactile, écran < 820 px ou peu de cœurs) : DPR plafonné à 1.25, 3 500 étoiles au lieu de 9 000, planètes en 64 segments, pas de bloom. `PerformanceMonitor` baisse le DPR et coupe le post-traitement si les FPS chutent.
- **WorldGate** : seuls les mondes proches de la caméra sont rendus.
- **prefers-reduced-motion** : pas de Lenis, pas d'intro animée, la caméra saute de station en station, les shaders arrêtent de s'animer, pas de curseur personnalisé.
- **Sans WebGL** : `Fallback` affiche tout le contenu en texte.

## Formulaire de contact

Aucun serveur n'est branché. Renseignez `CONTACT_ENDPOINT` dans `src/lib/content.ts` (Formspree, votre API…) pour envoyer de vrais messages. Sinon le formulaire valide les champs et indique clairement qu'il est en mode démo.
