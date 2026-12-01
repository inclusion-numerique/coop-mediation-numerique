# Fonctionnalité: Le compte RDV d'un administrateur suit le compte de test qu'il usurpe

> Pour une démonstration, un administrateur relie son propre agent RDV Service
> Public à un compte de test qu'il usurpe. Quand il usurpe ensuite un autre
> compte de test, son compte RDV le suit, avec ses rendez-vous et ses
> organisations, sans nouvelle connexion à RDV Service Public.

## Règle: Hors production, le compte RDV relié par l'administrateur passe au compte de test usurpé

### Scénario: Le compte RDV suit l'administrateur

* Étant donné un administrateur dont le compte RDV est relié à un autre compte de test
* Et ce compte RDV porte un rendez-vous et une organisation
* Quand l'administrateur usurpe le compte de test hors production
* Alors le compte RDV de l'administrateur est tenu par le compte de test usurpé
* Et le rendez-vous et l'organisation suivent le compte RDV
* Et une synchronisation est demandée pour le compte de test usurpé

### Scénario: Le compte RDV rendu à l'administrateur le suit aussi

* Étant donné un administrateur qui tient lui-même le compte RDV qu'il a relié
* Quand l'administrateur usurpe le compte de test hors production
* Alors le compte RDV de l'administrateur est tenu par le compte de test usurpé

### Scénario: Le compte RDV est déjà sur le compte de test usurpé

* Étant donné un administrateur dont le compte RDV est relié au compte de test usurpé
* Quand l'administrateur usurpe le compte de test hors production
* Alors le compte RDV de l'administrateur est tenu par le compte de test usurpé
* Et aucune synchronisation n'est demandée

## Règle: Le compte RDV que le compte de test tenait déjà est rendu à l'administrateur qui l'avait relié

Le dernier qui usurpe l'emporte. Le compte RDV que le compte de test tenait est
détaché sans être supprimé : il revient à l'administrateur qui l'avait relié.
Quand cet administrateur est inconnu, ou qu'il tient déjà un autre compte RDV,
rien ne bouge.

### Scénario: Le compte de test tenait le compte RDV d'un autre administrateur

* Étant donné un administrateur dont le compte RDV est relié à un autre compte de test
* Et le compte de test usurpé tient un compte RDV relié par un autre administrateur
* Quand l'administrateur usurpe le compte de test hors production
* Alors le compte RDV de l'administrateur est tenu par le compte de test usurpé
* Et l'ancien compte RDV du compte de test est rendu à l'autre administrateur

### Scénario: Le compte de test tenait un compte RDV relié sans usurpation

* Étant donné un administrateur dont le compte RDV est relié à un autre compte de test
* Et le compte de test usurpé tient un compte RDV relié sans usurpation
* Quand l'administrateur usurpe le compte de test hors production
* Alors le compte RDV de l'administrateur reste sur l'autre compte de test
* Et le compte de test usurpé garde son compte RDV
* Et aucune synchronisation n'est demandée

### Scénario: L'autre administrateur tient déjà un compte RDV

* Étant donné un administrateur dont le compte RDV est relié à un autre compte de test
* Et le compte de test usurpé tient un compte RDV relié par un autre administrateur
* Et cet autre administrateur tient déjà un compte RDV
* Quand l'administrateur usurpe le compte de test hors production
* Alors le compte RDV de l'administrateur reste sur l'autre compte de test
* Et le compte de test usurpé garde son compte RDV

## Règle: En production, rien ne bouge jamais

### Scénario: Usurpation d'un compte de test en production

* Étant donné un administrateur dont le compte RDV est relié à un autre compte de test
* Quand l'administrateur usurpe le compte de test en production
* Alors le compte RDV de l'administrateur reste sur l'autre compte de test
* Et aucune synchronisation n'est demandée

## Règle: Un compte réel ne récupère jamais le compte RDV d'un administrateur

### Scénario: Usurpation d'un compte réel

* Étant donné un administrateur dont le compte RDV est relié à un autre compte de test
* Quand l'administrateur usurpe un compte réel hors production
* Alors le compte RDV de l'administrateur reste sur l'autre compte de test

### Scénario: Le compte RDV de l'administrateur est tenu par un compte réel

* Étant donné un administrateur dont le compte RDV est relié à un compte réel
* Quand l'administrateur usurpe le compte de test hors production
* Alors le compte RDV de l'administrateur reste sur le compte réel
