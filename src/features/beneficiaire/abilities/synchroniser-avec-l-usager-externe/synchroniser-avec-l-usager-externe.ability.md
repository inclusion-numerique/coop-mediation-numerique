# Fonctionnalité: Synchroniser les fiches liées avec leur usager externe

> Quand un usager de RDV Service Public change, chaque fiche bénéficiaire qui lui
> est liée est mise à jour champ par champ. La référence est le dernier état de
> l'usager que La Coop connaissait : un champ que seul RDV a changé est repris,
> un champ que seule La Coop a changé est gardé, et un champ changé des deux
> côtés revient à la modification la plus récente. Les valeurs sont comparées
> après les normalisations de La Coop.

## Règle: Un champ que seul RDV Service Public a changé est repris

### Scénario: Téléphone changé chez RDV Service Public

* Étant donné une fiche liée à l’usager au téléphone "+33611111111", modifiée le "2026-11-29T10:00:00.000Z"
* Quand RDV Service Public change le téléphone de l’usager de "06 11 11 11 11" à "06 22 22 22 22" le "2026-11-30T09:00:00.000Z"
* Alors la fiche liée a le téléphone "+33622222222"

## Règle: Un champ que seule La Coop a changé est gardé

### Scénario: Téléphone changé dans La Coop seulement

* Étant donné une fiche liée à l’usager au téléphone "+33633333333", modifiée le "2026-11-29T10:00:00.000Z"
* Quand RDV Service Public change le téléphone de l’usager de "06 11 11 11 11" à "06 11 11 11 11" le "2026-11-30T09:00:00.000Z"
* Alors la fiche liée a le téléphone "+33633333333"

## Règle: Un champ changé des deux côtés revient à la modification la plus récente

### Scénario: La modification de RDV Service Public est la plus récente

* Étant donné une fiche liée à l’usager au téléphone "+33633333333", modifiée le "2026-11-29T10:00:00.000Z"
* Quand RDV Service Public change le téléphone de l’usager de "06 11 11 11 11" à "06 22 22 22 22" le "2026-11-30T09:00:00.000Z"
* Alors la fiche liée a le téléphone "+33622222222"

### Scénario: La modification de La Coop est la plus récente

* Étant donné une fiche liée à l’usager au téléphone "+33633333333", modifiée le "2026-11-30T10:00:00.000Z"
* Quand RDV Service Public change le téléphone de l’usager de "06 11 11 11 11" à "06 22 22 22 22" le "2026-11-30T09:00:00.000Z"
* Alors la fiche liée a le téléphone "+33633333333"

## Règle: Le téléphone et l’e-mail d’un proche ne sont pas repris

Chez RDV Service Public, un proche porte souvent le téléphone et l’e-mail de
son responsable : les reprendre mêlerait deux personnes.

### Scénario: Téléphone d’un proche

* Étant donné une fiche liée à l’usager au téléphone "+33611111111", modifiée le "2026-11-29T10:00:00.000Z"
* Quand RDV Service Public change le téléphone du proche de "06 11 11 11 11" à "06 22 22 22 22" le "2026-11-30T09:00:00.000Z"
* Alors la fiche liée a le téléphone "+33611111111"

## Règle: Une résidence est reprise avec la commune que fournit RDV Service Public

### Scénario: Nouvelle adresse avec sa commune

* Étant donné une fiche liée à l’usager au téléphone "+33611111111", modifiée le "2026-11-29T10:00:00.000Z"
* Quand RDV Service Public donne à l’usager l’adresse "3 rue des Lilas" à "Nantes", code postal "44000", code INSEE "44109"
* Alors la fiche liée habite "3 rue des Lilas" à "Nantes"

## Règle: L’alignement des écarts déjà en base donne raison au plus récent

Avant que les fiches et les usagers se synchronisent, des écarts se sont
accumulés. Une fiche modifiée depuis la dernière lecture de l’usager garde sa
valeur, qui partira vers RDV Service Public à la prochaine demande de
rendez-vous ; sinon, la fiche reprend celle de RDV Service Public.

### Scénario: Fiche plus ancienne que la dernière lecture de l’usager

* Étant donné une fiche liée à l’usager au téléphone "+33611111111", modifiée le "2026-11-19T10:00:00.000Z"
* Et un usager lu le "2026-11-20T10:00:00.000Z" au téléphone "06 22 22 22 22"
* Quand j’aligne les fiches liées
* Alors la fiche liée a le téléphone "+33622222222"

### Scénario: Fiche modifiée depuis la dernière lecture de l’usager

* Étant donné une fiche liée à l’usager au téléphone "+33611111111", modifiée le "2026-11-21T10:00:00.000Z"
* Et un usager lu le "2026-11-20T10:00:00.000Z" au téléphone "06 22 22 22 22"
* Quand j’aligne les fiches liées
* Alors la fiche liée a le téléphone "+33611111111"

### Scénario: Simulation de l’alignement

* Étant donné une fiche liée à l’usager au téléphone "+33611111111", modifiée le "2026-11-19T10:00:00.000Z"
* Et un usager lu le "2026-11-20T10:00:00.000Z" au téléphone "06 22 22 22 22"
* Quand je simule l’alignement des fiches liées
* Alors la fiche liée a le téléphone "+33611111111"
