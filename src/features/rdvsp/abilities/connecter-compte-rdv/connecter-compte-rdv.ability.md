# Fonctionnalité: Connecter un compte RDV Service Public

## Règle: La liaison exige que l'agent porte la même adresse e-mail que le compte La Coop

### Scénario: Lier un compte dont l'e-mail correspond

* Étant donné un agent RDV Service Public portant l’e-mail du médiateur
* Quand je connecte mon compte RDV Service Public
* Alors le compte est lié
* Et le compte est enregistré avec les jetons reçus

### Scénario: Refuser un compte dont l'e-mail diffère

* Étant donné un agent RDV Service Public portant l’e-mail "autre.agent@example.com"
* Quand je connecte mon compte RDV Service Public
* Alors la connexion échoue avec l’erreur "EmailAgentDifferent"
* Et aucun compte RDV n’est enregistré

## Règle: Pendant l'usurpation d'un compte de test, l'agent peut porter l'e-mail de l'administrateur

Pour une démonstration, un administrateur usurpe un compte de test et le relie à
son propre agent RDV Service Public. Le compte RDV retient l'administrateur qui
l'a relié. Un compte réel ne récupère jamais l'agent d'un administrateur, et un
agent ne se relie qu'à un seul compte La Coop.

### Scénario: Démonstration sur un compte de test usurpé

* Étant donné un administrateur "admin.demo@example.com" qui usurpe le compte de test
* Et un agent RDV Service Public portant l’e-mail "admin.demo@example.com"
* Quand je connecte mon compte RDV Service Public
* Alors le compte est lié
* Et le compte RDV retient l’administrateur qui l’a relié

### Scénario: Connexion sans usurpation

* Étant donné un agent RDV Service Public portant l’e-mail du médiateur
* Quand je connecte mon compte RDV Service Public
* Alors le compte RDV ne retient aucun administrateur

### Scénario: Usurpation d'un compte réel

* Étant donné un administrateur "admin.demo@example.com" qui usurpe un compte réel
* Et un agent RDV Service Public portant l’e-mail "admin.demo@example.com"
* Quand je connecte mon compte RDV Service Public
* Alors la connexion échoue avec l’erreur "EmailAgentDifferent"

### Scénario: Agent déjà relié à un compte réel

* Étant donné un administrateur "admin.demo@example.com" qui usurpe le compte de test
* Et un agent RDV Service Public portant l’e-mail "admin.demo@example.com"
* Et cet agent est déjà relié à un compte réel de La Coop
* Quand je connecte mon compte RDV Service Public
* Alors la connexion échoue avec l’erreur "AgentDejaLie"

## Règle: L'agent de l'administrateur relié à un autre compte de test suit l'usurpation

La connexion prouve à qui appartient l'agent : quand il porte l'e-mail de
l'administrateur qui usurpe, son compte RDV relié à un autre compte de test
passe au compte usurpé et retient cet administrateur, quel que soit
l'administrateur retenu jusque-là, connu ou non.

### Scénario: Agent relié par le même administrateur à un autre compte de test

* Étant donné un administrateur "admin.demo@example.com" qui usurpe le compte de test
* Et un agent RDV Service Public portant l’e-mail "admin.demo@example.com"
* Et cet agent est relié par cet administrateur à un autre compte de test
* Quand je connecte mon compte RDV Service Public
* Alors le compte est lié
* Et le compte est enregistré avec les jetons reçus
* Et le compte RDV retient l’administrateur qui l’a relié

### Scénario: Agent relié par le même administrateur, le compte de test tenant déjà un compte RDV

* Étant donné un administrateur "admin.demo@example.com" qui usurpe le compte de test
* Et un agent RDV Service Public portant l’e-mail "admin.demo@example.com"
* Et cet agent est relié par cet administrateur à un autre compte de test
* Et le compte de test tient déjà un compte RDV relié par un autre administrateur
* Quand je connecte mon compte RDV Service Public
* Alors le compte est enregistré avec les jetons reçus
* Et le compte RDV que tenait le compte de test revient à l’autre administrateur

### Scénario: Agent de l'administrateur relié sans usurpateur connu à un autre compte de test

* Étant donné un administrateur "admin.demo@example.com" qui usurpe le compte de test
* Et un agent RDV Service Public portant l’e-mail "admin.demo@example.com"
* Et cet agent est relié sans usurpateur connu à un autre compte de test
* Quand je connecte mon compte RDV Service Public
* Alors le compte est lié
* Et le compte est enregistré avec les jetons reçus
* Et le compte RDV retient l’administrateur qui l’a relié

### Scénario: Agent de l'administrateur relié par un autre administrateur

* Étant donné un administrateur "admin.demo@example.com" qui usurpe le compte de test
* Et un agent RDV Service Public portant l’e-mail "admin.demo@example.com"
* Et cet agent est relié par un autre administrateur à un autre compte de test
* Quand je connecte mon compte RDV Service Public
* Alors le compte est enregistré avec les jetons reçus
* Et le compte RDV retient l’administrateur qui l’a relié

### Scénario: Agent relié par le même administrateur à un compte réel

* Étant donné un administrateur "admin.demo@example.com" qui usurpe le compte de test
* Et un agent RDV Service Public portant l’e-mail "admin.demo@example.com"
* Et cet agent est relié par cet administrateur à un compte réel
* Quand je connecte mon compte RDV Service Public
* Alors la connexion échoue avec l’erreur "AgentDejaLie"

## Règle: En production, la connexion ne rattache rien et ne retient aucun administrateur

### Scénario: Agent de l'administrateur relié à un autre compte de test, en production

* Étant donné un administrateur "admin.demo@example.com" qui usurpe le compte de test
* Et un agent RDV Service Public portant l’e-mail "admin.demo@example.com"
* Et cet agent est relié par cet administrateur à un autre compte de test
* Quand je connecte mon compte RDV Service Public en production
* Alors la connexion échoue avec l’erreur "AgentDejaLie"

### Scénario: Démonstration sur un compte de test usurpé, en production

* Étant donné un administrateur "admin.demo@example.com" qui usurpe le compte de test
* Et un agent RDV Service Public portant l’e-mail "admin.demo@example.com"
* Quand je connecte mon compte RDV Service Public en production
* Alors le compte est lié
* Et le compte RDV ne retient aucun administrateur

## Règle: La fenêtre de synchronisation n'est ouverte qu'à la première connexion

### Scénario: Première connexion

* Étant donné un agent RDV Service Public portant l’e-mail du médiateur
* Quand je connecte mon compte RDV Service Public
* Alors la synchronisation démarre au début du jour courant

### Scénario: Reconnexion d'un compte existant

* Étant donné un compte RDV déjà lié synchronisé depuis le "2026-01-15"
* Et un agent RDV Service Public portant l’e-mail du médiateur
* Quand je connecte mon compte RDV Service Public
* Alors la synchronisation démarre toujours au "2026-01-15"

## Règle: Une reconnexion répare le compte sans rien détruire

### Scénario: Reconnecter un compte en erreur

* Étant donné un compte RDV en erreur "invalid_grant"
* Et un agent RDV Service Public portant l’e-mail du médiateur
* Quand je connecte mon compte RDV Service Public
* Alors le compte est lié
* Et le compte ne porte plus d’erreur

### Scénario: Reconnecter un compte déconnecté

* Étant donné un compte RDV déconnecté
* Et un agent RDV Service Public portant l’e-mail du médiateur
* Quand je connecte mon compte RDV Service Public
* Alors le compte est lié
* Et le compte n’est plus marqué déconnecté

### Scénario: Reconnexion préservant les réglages du médiateur

* Étant donné un compte RDV déjà lié affichant les rendez-vous dans les activités
* Et un agent RDV Service Public portant l’e-mail du médiateur
* Quand je connecte mon compte RDV Service Public
* Alors le compte affiche toujours les rendez-vous dans les activités

### Scénario: Reconnexion préservant l'affichage des rendez-vous désactivé

* Étant donné un compte RDV déjà lié masquant les rendez-vous dans les activités
* Et un agent RDV Service Public portant l’e-mail du médiateur
* Quand je connecte mon compte RDV Service Public
* Alors le compte masque toujours les rendez-vous dans les activités

## Règle: Une première connexion affiche les rendez-vous dans les activités

### Scénario: Première connexion affichant les rendez-vous

* Étant donné un agent RDV Service Public portant l’e-mail du médiateur
* Quand je connecte mon compte RDV Service Public
* Alors le compte connecté affiche les rendez-vous dans les activités

## Règle: Un code d'autorisation refusé interrompt la liaison

### Scénario: Code refusé par RDV Service Public

* Étant donné un code d’autorisation refusé
* Quand je connecte mon compte RDV Service Public
* Alors la connexion échoue avec l’erreur "CodeAutorisationRefuse"
* Et aucun compte RDV n’est enregistré
