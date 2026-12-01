# Fonctionnalité: Réinitialiser le compte RDV d'un compte de test

> Quand l'administration remet un compte de test dans son état d'origine, son
> compte RDV disparaît avec ses rendez-vous. Le compte RDV qu'un administrateur
> y avait relié pour une démonstration est épargné : il lui est rendu.

## Règle: Le compte RDV relié par un administrateur lui est rendu

### Scénario: Rendre le compte RDV à l'administrateur qui l'a relié

* Étant donné un compte de test qui tient un compte RDV relié par un administrateur
* Et ce compte RDV de démonstration porte un rendez-vous
* Quand le compte RDV du compte de test est réinitialisé
* Alors le compte RDV est tenu par l'administrateur qui l'a relié
* Et le rendez-vous du compte RDV de démonstration existe toujours

### Scénario: L'administrateur tient déjà un autre compte RDV

* Étant donné un compte de test qui tient un compte RDV relié par un administrateur
* Et cet administrateur tient déjà un autre compte RDV
* Quand le compte RDV du compte de test est réinitialisé
* Alors le compte RDV reste tenu par le compte de test

## Règle: Le compte RDV propre au compte de test est supprimé avec ses rendez-vous

### Scénario: Supprimer un compte RDV relié sans usurpation

* Étant donné un compte de test qui tient un compte RDV relié sans usurpation
* Et ce compte RDV de démonstration porte un rendez-vous
* Quand le compte RDV du compte de test est réinitialisé
* Alors le compte RDV n'existe plus
* Et le rendez-vous du compte RDV de démonstration n'existe plus
