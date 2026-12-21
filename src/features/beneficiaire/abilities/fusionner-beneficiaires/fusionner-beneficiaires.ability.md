# Fonctionnalité: Fusionner des bénéficiaires

## Règle: La fusion conserve les valeurs de la destination et complète avec la source

### Scénario: Fusionner deux bénéficiaires du médiateur

* Étant donné un bénéficiaire destination sans email
* Et un bénéficiaire source avec l'email "source@example.com"
* Quand je fusionne la source dans la destination
* Alors la fusion réussit
* Et la destination porte l'email "source@example.com"
* Et la source est marquée fusionnée vers la destination

### Scénario: La destination reprend le lien de la source avec RDV Service Public

* Étant donné un bénéficiaire destination sans email
* Et un bénéficiaire source lié à l'usager RDV 990404
* Quand je fusionne la source dans la destination
* Alors la fusion réussit
* Et la destination est liée à l'usager RDV 990404

## Règle: La fusion exige que la source et la destination existent

### Scénario: Source introuvable

* Étant donné un bénéficiaire destination sans email
* Quand je fusionne une source inexistante dans la destination
* Alors la fusion échoue avec l'erreur "BeneficiaireSourceIntrouvable"

### Scénario: Destination introuvable

* Étant donné un bénéficiaire source avec l'email "source@example.com"
* Quand je fusionne la source dans une destination inexistante
* Alors la fusion échoue avec l'erreur "BeneficiaireDestinationIntrouvable"

## Règle: Une fiche fusionnée ou supprimée entre la lecture et l'écriture fait échouer la fusion sans erreur technique

Les doublons affichés peuvent se chevaucher (trois fiches donnent trois
paires) et une même fusion peut être envoyée deux fois : la seconde écriture
trouve alors une fiche qui n'est plus active, et la fusion échoue avec un
code fermé au lieu de lever une exception.

### Scénario: L'écriture de la fusion d'une source déjà fusionnée échoue

* Étant donné un bénéficiaire destination sans email
* Et un bénéficiaire source avec l'email "source@example.com"
* Et la source déjà fusionnée dans la destination
* Quand l'écriture de la fusion verse la source dans la destination
* Alors l'écriture de la fusion échoue avec l'erreur "BeneficiaireSourceIntrouvable"

### Scénario: L'écriture de la fusion vers une destination déjà fusionnée échoue

* Étant donné un bénéficiaire destination sans email
* Et un bénéficiaire source avec l'email "source@example.com"
* Et la destination déjà fusionnée dans un autre bénéficiaire
* Quand l'écriture de la fusion verse la source dans la destination
* Alors l'écriture de la fusion échoue avec l'erreur "BeneficiaireDestinationIntrouvable"
* Et la source n'est pas fusionnée

### Scénario: La même fusion envoyée deux fois en même temps n'est enregistrée qu'une fois

* Étant donné un bénéficiaire destination sans email
* Et un bénéficiaire source avec l'email "source@example.com"
* Quand je fusionne deux fois en même temps la source dans la destination
* Alors une seule des deux fusions réussit
* Et l'autre fusion échoue avec l'erreur "BeneficiaireSourceIntrouvable"
* Et la source est marquée fusionnée vers la destination

## Règle: Un médiateur ne fusionne jamais le bénéficiaire d'un autre médiateur

### Scénario: Fusionner le bénéficiaire d'un autre médiateur échoue

* Étant donné un bénéficiaire destination sans email
* Et un bénéficiaire enregistré pour un autre médiateur
* Quand je fusionne le bénéficiaire de l'autre médiateur dans la destination
* Alors la fusion échoue avec l'erreur "BeneficiaireSourceIntrouvable"
* Et le bénéficiaire de l'autre médiateur garde son identité

### Scénario: L'écriture de la fusion n'atteint pas le bénéficiaire d'un autre médiateur

* Étant donné un bénéficiaire destination sans email
* Et un bénéficiaire enregistré pour un autre médiateur
* Quand l'écriture de la fusion verse le bénéficiaire de l'autre médiateur dans la destination
* Alors l'écriture de la fusion est refusée
* Et le bénéficiaire de l'autre médiateur garde son identité

## Règle: La fusion recalcule le premier accompagnement de la destination dans sa transaction

La règle du premier accompagnement appartient aux activités : le point
d'entrée la fournit à l'écriture de la fusion, qui l'applique à la destination
une fois les accompagnements de la source reportés, sans rien en décider.

### Scénario: La fusion n'est pas enregistrée si le recalcul du premier accompagnement échoue

* Étant donné un bénéficiaire destination sans email
* Et un bénéficiaire source avec l'email "source@example.com"
* Quand je fusionne la source dans la destination alors que le recalcul du premier accompagnement échoue
* Alors la fusion est interrompue
* Et la source n'est pas fusionnée
