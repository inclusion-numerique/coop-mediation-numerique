# Fonctionnalité: Fusionner les fiches liées en double

> Avant que les écritures vers RDV Service Public soient ordonnées, plusieurs
> fiches d’un même médiateur ont pu se lier au même usager : des fiches créées
> deux fois par des passes simultanées, mais aussi des proches qui partagent le
> téléphone ou l’e-mail de l’usager. Les premières sont fusionnées ; les
> secondes sont d’autres personnes, qu’on délie de l’usager sans les fusionner.
> Ce partage se décide en relisant les fiches, il est donné à l’opération, qui
> se simule avant d’être appliquée.

## Règle: Les fiches d’une même personne liées au même usager sont fusionnées

La fiche gardée est celle qui a le plus d’accompagnements, la plus ancienne à
égalité.

### Scénario: Deux fiches de la même personne

* Étant donné une fiche "Jean" liée à l’usager, créée le "2025-01-01"
* Et une fiche "Jean-Marie" liée à l’usager, créée le "2026-01-01"
* Quand je fusionne les fiches liées en double
* Alors la fiche "Jean" reste liée à l’usager
* Et la fiche "Jean-Marie" est fusionnée dans la fiche "Jean"

### Scénario: Simulation de la fusion

* Étant donné une fiche "Jean" liée à l’usager, créée le "2025-01-01"
* Et une fiche "Jean-Marie" liée à l’usager, créée le "2026-01-01"
* Quand je simule la fusion des fiches liées en double
* Alors la fiche "Jean-Marie" reste liée à l’usager

## Règle: Les personnes distinctes de l’usager sont déliées, jamais fusionnées avec lui

Les fiches d’une même personne distincte sont fusionnées entre elles, puis
déliées. Elles gardent leurs accompagnements.

### Scénario: Un proche partage le contact de l’usager

* Étant donné une fiche "Anna" liée à l’usager, créée le "2026-02-01"
* Et une fiche "Lucine" liée à l’usager, créée le "2026-01-01"
* Et une fiche "Lusine" liée à l’usager, créée le "2026-03-01"
* Et les fiches "Lucine, Lusine" sont une autre personne que l’usager
* Quand je fusionne les fiches liées en double
* Alors la fiche "Anna" reste liée à l’usager
* Et la fiche "Lusine" est fusionnée dans la fiche "Lucine"
* Et la fiche "Lucine" n’est liée à aucun usager

### Scénario: Un partage qui ne correspond plus aux fiches

* Étant donné une fiche "Anna" liée à l’usager, créée le "2026-02-01"
* Et une fiche "Lucine" liée à l’usager, créée le "2026-01-01"
* Et un partage qui ne cite que la fiche "Anna"
* Quand je fusionne les fiches liées en double
* Alors l’opération échoue avec l’erreur "SeparationIncoherente"
* Et la fiche "Lucine" reste liée à l’usager
