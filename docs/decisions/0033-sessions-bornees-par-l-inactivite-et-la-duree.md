---
status: "accepted"
date: 2026-12-19
decision-makers:
  - Marc Gavanier
---

# Les sessions sont bornées par l'inactivité et par leur durée totale

## Context and Problem Statement

Une session ouverte sur la plateforme donnait accès à des données de
bénéficiaires, des personnes accompagnées, sans autre limite que la durée par
défaut de la bibliothèque d'authentification : trente jours, renouvelés à
chaque visite. Une session pouvait donc rester ouverte indéfiniment tant que la
personne revenait au moins une fois par mois, et un poste laissé ouvert ou un
jeton volé gardait son pouvoir très longtemps.

Les références du domaine demandent des durées bien plus courtes pour une
application qui manipule des données personnelles : l'OWASP recommande de
quinze à trente minutes d'inactivité et quatre à huit heures au plus, et le
niveau AAL2 du NIST (SP 800-63B-4) demande une réauthentification après
vingt-quatre heures au plus et après une heure d'inactivité. La recommandation
R12 de l'ANSSI demande une durée adaptée au cas d'usage, sans chiffre.

Ces durées sont conçues pour des applications utilisées en continu. Les
personnes qui utilisent la plateforme sont des médiatrices et des médiateurs
numériques qui la consultent par séquences, entre deux accompagnements, parfois
à plusieurs jours d'écart, et qui se reconnectent par ProConnect, une
authentification fédérée qui ne demande pas de mot de passe à retaper.

## Decision Drivers

- Réduire la fenêtre pendant laquelle un jeton volé ou un poste oublié donne
  accès aux données.
- Ne pas imposer une reconnexion à chaque pause à des personnes qui travaillent
  par séquences espacées.
- Une règle simple, la même pour tout le monde, sans réglage par personne.
- Un changement additif, sans migration destructive.

## Considered Options

- Quatre jours d'inactivité et quatorze jours au plus (option retenue)
- Les durées des références, une heure et vingt-quatre heures
- Garder la durée par défaut de la bibliothèque

## Decision Outcome

Option retenue : « Quatre jours d'inactivité et quatorze jours au plus »,
parce qu'elle borne la durée d'une session sans obliger à se reconnecter les
personnes qui consultent la plateforme par séquences espacées. Une
session expire quatre jours après sa dernière activité, et au plus quatorze
jours après son ouverture, même si la personne l'utilise sans interruption.
La règle vaut pour toutes les personnes, administrateurs compris.

### L'inactivité prolonge la session, la durée totale ne se prolonge pas

Chaque activité repousse l'expiration de quatre jours, mais au plus une fois
par heure, pour ne pas écrire en base à chaque requête. La date d'ouverture de
la session est enregistrée une fois pour toutes : prolonger la session ne la
change pas. Passé quatorze jours, la session est refusée puis supprimée, et la
personne se reconnecte par ProConnect.

### Fermer un compte ferme ses sessions

Supprimer un compte supprime toutes ses sessions : aucune session
ne survit à la fermeture du compte qui l'a ouverte.

### L'écart aux références est assumé

Les durées retenues sont plus longues que celles de l'OWASP et du NIST.
L'écart est un choix : des durées de l'ordre de l'heure obligeraient
des personnes qui consultent la plateforme à plusieurs jours d'écart à se
reconnecter à chaque fois, sans que la sécurité y gagne tant que les
compensations suivantes tiennent.

Les compensations sont les suivantes.

- La connexion passe par ProConnect, authentification fédérée : une
  reconnexion repasse par le fournisseur d'identité.
- Le jeton de session n'est jamais gardé en clair en base, seule son empreinte
  l'est, et il est transmis dans un cookie inaccessible aux scripts de la page :
  sa fuite par la base ou par un script est écartée.
- Un administrateur peut fermer toutes les sessions d'une personne, et
  supprimer son compte les ferme.

### Consequences

- Good, because une session abandonnée ou volée cesse de fonctionner au plus
  quatre jours après sa dernière activité, et quatorze jours après son
  ouverture quoi qu'il arrive.
- Good, because la règle est unique et ne demande aucun réglage.
- Good, because la durée totale ne se repousse pas par l'usage : une personne
  se reconnecte au moins toutes les deux semaines.
- Bad, because ces durées restent bien au-delà de celles des références, et
  l'écart n'est tenu que par les compensations ci-dessus.
- Bad, because les sessions déjà ouvertes au déploiement reçoivent une date
  d'ouverture égale à celle du déploiement : elles vivent jusqu'à quatorze
  jours de plus au plus.
- Neutral, because il n'y a pas de mode pour un poste partagé, pas de liste des
  sessions actives, et pas de réauthentification avant un export : ces mesures
  restent à examiner séparément.

### Confirmation

Les tests d'intégration de l'adaptateur d'authentification jouent la règle :
une session sans activité depuis plus de quatre jours est refusée, une session
ouverte depuis plus de quatorze jours est refusée même active, et prolonger une
session ne change pas sa date d'ouverture. Un test unitaire vérifie les durées
de la configuration.

## Pros and Cons of the Options

### Les durées des références, une heure et vingt-quatre heures

Elle suivrait les normes à la lettre. Elle a été écartée parce qu'elle
obligerait à se reconnecter à chaque pause de plus d'une heure des
personnes qui travaillent par séquences, pour un gain de sécurité que les
compensations apportent déjà en grande partie.

### Garder la durée par défaut de la bibliothèque

Trente jours renouvelés à chaque visite : une session pouvait ne jamais
expirer. Elle a été écartée parce qu'elle laissait une fenêtre d'exposition
sans borne.

## More Information

### Où trouver le détail

Le comportement de l'authentification et de la fermeture des sessions est
décrit par les abilities de la feature d'authentification et de celle des
utilisateurs.

### Références

- [OWASP, Session Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html)
- [NIST SP 800-63B-4, Authenticator Assurance Level 2](https://pages.nist.gov/800-63-4/sp800-63b.html)
- [ANSSI, publications et recommandations](https://cyber.gouv.fr/publications)

### Historique

- 2026-12-19, Marc Gavanier : rédaction initiale de l'ADR.
