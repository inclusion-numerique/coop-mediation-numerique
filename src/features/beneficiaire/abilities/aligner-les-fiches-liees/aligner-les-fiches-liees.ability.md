# Fonctionnalité: Aligner les fiches liées sur leur usager externe

> Avant que les fiches et les usagers de RDV Service Public se synchronisent,
> La Coop ne faisait que compléter les fiches, et des écarts se sont
> accumulés. L’alignement les traite une fois, fiche par fiche, en donnant
> raison au plus récent. Il se simule avant d’être appliqué.

## Règle: L’alignement des écarts déjà en base donne raison au plus récent

Une fiche modifiée depuis la dernière lecture de l’usager garde sa valeur, qui
partira vers RDV Service Public à la prochaine demande de rendez-vous ; sinon,
la fiche reprend celle de RDV Service Public.

### Scénario: Fiche plus ancienne que la dernière lecture de l’usager

* Étant donné une fiche à aligner au téléphone "+33611111111", modifiée le "2026-11-19T10:00:00.000Z"
* Et un usager lu le "2026-11-20T10:00:00.000Z" au téléphone "06 22 22 22 22"
* Quand j’aligne les fiches liées
* Alors la fiche alignée a le téléphone "+33622222222"

### Scénario: Fiche modifiée depuis la dernière lecture de l’usager

* Étant donné une fiche à aligner au téléphone "+33611111111", modifiée le "2026-11-21T10:00:00.000Z"
* Et un usager lu le "2026-11-20T10:00:00.000Z" au téléphone "06 22 22 22 22"
* Quand j’aligne les fiches liées
* Alors la fiche alignée a le téléphone "+33611111111"

### Scénario: Simulation de l’alignement

* Étant donné une fiche à aligner au téléphone "+33611111111", modifiée le "2026-11-19T10:00:00.000Z"
* Et un usager lu le "2026-11-20T10:00:00.000Z" au téléphone "06 22 22 22 22"
* Quand je simule l’alignement des fiches liées
* Alors la fiche alignée a le téléphone "+33611111111"
