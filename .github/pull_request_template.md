<!-- Garder les points qui concernent la PR, supprimer les autres. -->

## Accessibilité, à vérifier soi-même

La CI contrôle chaque page du plan du site à 1 280 px et à 320 px : règles A et AA d'axe, titres, zones, balisage des textes et des tableaux, défilement horizontal. Les stories y ajoutent le contraste en thème sombre et le contour du focus. Elle ne juge pas le sens.

- [ ] Les nouveaux liens et boutons se comprennent seuls, hors de leur contexte.
- [ ] Le parcours se fait en entier au clavier, sans perdre le focus, dans un ordre qui suit la lecture.
- [ ] Une image qui porte une information a un texte de remplacement ; une image décorative a `alt=""`.
- [ ] Un changement affiché sans rechargement de la page est annoncé (`role="status"` ou `role="alert"`).
- [ ] Un message d'erreur dit ce qui ne va pas et comment le corriger, avec un exemple de saisie quand un format est attendu.
- [ ] Une information donnée par un graphique ou une carte se trouve aussi dans la page, en texte ou en tableau.
- [ ] Le titre de la page (onglet du navigateur) dit où l'on est.
