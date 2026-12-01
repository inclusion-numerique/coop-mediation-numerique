# Fonctionnalité: Mettre à jour les fiches liées depuis leur usager externe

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

## Règle: Un nom altéré ne remplace jamais un nom fiable, et cède devant lui

Un nom ou un prénom est altéré quand il porte une civilité, un chiffre, une
étoile, une parenthèse, un point d’interrogation, une seule lettre ou un
bouche-trou. Sans date pour départager, seule cette règle désigne la valeur à
garder.

### Scénario: Prénom altéré chez RDV Service Public

* Étant donné une fiche liée à l’usager au prénom "Jean"
* Quand une passe trouve le prénom de l’usager changé de "Jean" à "Mr Jean"
* Alors la fiche liée a le prénom "Jean"

### Scénario: Prénom altéré dans la fiche

* Étant donné une fiche liée à l’usager au prénom "?"
* Quand une passe trouve le prénom de l’usager changé de "Jean" à "Jeanne"
* Alors la fiche liée a le prénom "Jeanne"

## Règle: Une fiche d’usager supprimé ne change jamais

### Scénario: Fiche d’usager supprimé

* Étant donné une fiche liée à l’usager au prénom "Usager supprimé"
* Quand une passe trouve le prénom de l’usager changé de "Jean" à "Jeanne"
* Alors la fiche liée a le prénom "Usager supprimé"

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
