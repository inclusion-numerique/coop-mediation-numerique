# Fonctionnalité: Synchroniser les rendez-vous d'un compte RDV

## Règle: Ce que RDV Service Public renvoie fait foi

### Scénario: Rendez-vous inconnu de La Coop

* Étant donné un compte RDV à synchroniser
* Et RDV Service Public renvoie un rendez-vous à venir
* Quand je synchronise les rendez-vous
* Alors le rendez-vous est enregistré
* Et le bilan compte 1 rendez-vous créé
* Et l’usager du rendez-vous est enregistré

### Scénario: Rendez-vous déjà à jour

* Étant donné un compte RDV à synchroniser
* Et un rendez-vous déjà enregistré au statut "unknown"
* Et RDV Service Public renvoie ce rendez-vous au statut "unknown"
* Quand je synchronise les rendez-vous
* Alors le bilan compte 1 rendez-vous inchangé
* Et le bilan compte 0 rendez-vous mis à jour

### Scénario: Statut modifié chez RDV Service Public

* Étant donné un compte RDV à synchroniser
* Et un rendez-vous déjà enregistré au statut "unknown"
* Et RDV Service Public renvoie ce rendez-vous au statut "seen"
* Quand je synchronise les rendez-vous
* Alors le rendez-vous enregistré porte le statut "seen"
* Et le bilan compte 1 rendez-vous mis à jour

### Scénario: Rendez-vous disparu de RDV Service Public

* Étant donné un compte RDV à synchroniser
* Et un rendez-vous déjà enregistré au statut "unknown"
* Et RDV Service Public ne renvoie aucun rendez-vous
* Quand je synchronise les rendez-vous
* Alors le rendez-vous n’est plus enregistré
* Et le bilan compte 1 rendez-vous supprimé

## Règle: Une passe n'écrase pas un état plus récent que le sien

Une passe laisse de côté ce qui a été écrit depuis moins de cinq minutes : une
notification vient de l'apporter, et une autre passe a pu le faire juste avant.

### Scénario: Rendez-vous notifié pendant la passe

* Étant donné un compte RDV à synchroniser
* Et un rendez-vous enregistré au statut "seen" par une notification reçue pendant la passe
* Et RDV Service Public renvoie ce rendez-vous au statut "unknown"
* Quand je synchronise les rendez-vous
* Alors le rendez-vous enregistré porte le statut "seen"
* Et le bilan compte 1 rendez-vous ignoré
* Et le bilan compte 0 rendez-vous mis à jour

### Scénario: Rendez-vous créé par une notification pendant la passe

* Étant donné un compte RDV à synchroniser
* Et un rendez-vous enregistré au statut "unknown" par une notification reçue pendant la passe
* Et RDV Service Public ne renvoie aucun rendez-vous
* Quand je synchronise les rendez-vous
* Alors le rendez-vous est enregistré
* Et le bilan compte 0 rendez-vous supprimé

### Scénario: Rendez-vous supprimé par une notification pendant la passe

* Étant donné un compte RDV à synchroniser
* Et un rendez-vous supprimé par une notification reçue pendant la passe
* Et RDV Service Public renvoie ce rendez-vous au statut "unknown"
* Quand je synchronise les rendez-vous
* Alors le rendez-vous n’est plus enregistré
* Et le bilan compte 1 rendez-vous ignoré

### Scénario: Usager effacé par une notification pendant la passe

* Étant donné un compte RDV à synchroniser
* Et un usager effacé par une notification reçue pendant la passe
* Et RDV Service Public renvoie ce rendez-vous au statut "unknown"
* Quand je synchronise les rendez-vous
* Alors le rendez-vous est enregistré sans participant
* Et l’usager effacé n’est pas recréé

## Règle: L'import d'une organisation rattachée pendant la passe n'est pas une dérive

Quand un compte gagne une organisation, la passe importe tous ses rendez-vous :
ces créations ne viennent pas d'une notification perdue.

### Scénario: Organisation rattachée pendant la passe

* Étant donné un compte RDV à synchroniser
* Et RDV Service Public renvoie un rendez-vous à venir
* Quand je synchronise les rendez-vous de leur organisation, rattachée pendant la passe
* Alors le bilan compte 1 rendez-vous créé
* Et le bilan compte 1 rendez-vous importé

## Règle: Un échec de l'API laisse la base intacte

### Scénario: RDV Service Public injoignable

* Étant donné un compte RDV à synchroniser
* Et un rendez-vous déjà enregistré au statut "unknown"
* Et RDV Service Public refusera de lister les rendez-vous
* Quand je synchronise les rendez-vous
* Alors la synchronisation des rendez-vous échoue avec l’erreur "ApiIndisponible"
* Et le rendez-vous enregistré porte le statut "unknown"
