# Fonctionnalité: Aligner les fiches liées sur leur usager externe

> Avant que les fiches et les usagers de RDV Service Public se synchronisent,
> La Coop ne faisait que compléter les fiches, et des écarts se sont
> accumulés. Rien ne date les modifications faites chez RDV Service Public :
> l’alignement ne corrige donc que ce qui est manifestement faux dans une
> fiche, et laisse les autres écarts partir vers RDV Service Public à la
> prochaine demande de rendez-vous. Il se simule avant d’être appliqué.

## Règle: Une valeur vide ou altérée de la fiche reprend la valeur fiable de RDV Service Public

Un nom ou un prénom est altéré quand il porte une civilité, un chiffre, une
étoile, une parenthèse, un point d’interrogation, une seule lettre ou un
bouche-trou. Une fiche d’usager supprimé ne change jamais.

### Scénario: Prénom altéré dans la fiche

* Étant donné une fiche à aligner au prénom "?"
* Et un usager au prénom "Jeanne"
* Quand j’aligne les fiches liées
* Alors la fiche alignée a le prénom "Jeanne"

### Scénario: Prénom altéré chez RDV Service Public

* Étant donné une fiche à aligner au prénom "Jean"
* Et un usager au prénom "Mr Jean"
* Quand j’aligne les fiches liées
* Alors la fiche alignée a le prénom "Jean"

### Scénario: Fiche d’usager supprimé

* Étant donné une fiche à aligner au prénom "Usager supprimé"
* Et un usager au prénom "Jeanne"
* Quand j’aligne les fiches liées
* Alors la fiche alignée a le prénom "Usager supprimé"

### Scénario: Simulation de l’alignement

* Étant donné une fiche à aligner au prénom "?"
* Et un usager au prénom "Jeanne"
* Quand je simule l’alignement des fiches liées
* Alors la fiche alignée a le prénom "?"
