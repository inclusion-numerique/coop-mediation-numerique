# Fonctionnalité: Navigation

> La coop est l'espace de travail des utilisateurs inscrits. Un compte
> d'administration n'y a pas sa place, et un utilisateur qui n'a pas achevé son
> inscription est renvoyé vers elle.

## Règle: La coop est réservée aux utilisateurs

### Scénario: Un administrateur n'entre pas dans la coop

* Étant donné un compte "Admin" dont l'inscription est achevée
* Quand ce compte demande l'accès à la coop
* Alors la coop lui est réservée aux utilisateurs, en tant que "Admin"

## Règle: Un utilisateur entre dans la coop une fois son inscription achevée

### Scénario: Un utilisateur dont l'inscription est inachevée est renvoyé vers elle

* Étant donné un compte "User" dont l'inscription n'est pas achevée
* Quand ce compte demande l'accès à la coop
* Alors la coop lui reste fermée tant que son inscription est inachevée

### Scénario: Un utilisateur inscrit entre dans la coop

* Étant donné un compte "User" dont l'inscription est achevée
* Quand ce compte demande l'accès à la coop
* Alors la coop lui est ouverte

## Règle: Le plan du site ne montre à chacun que les pages qui lui sont ouvertes

### Scénario: Sans connexion, le plan se limite aux pages publiques

* Étant donné un visiteur non connecté
* Quand ce visiteur consulte le plan du site
* Alors le plan du site contient "/mentions-legales"
* Et le plan du site ne contient pas "/coop/mes-activites"
* Et le plan du site ne contient pas "/administration/utilisateurs"

### Scénario: Un médiateur voit la saisie de ses accompagnements

* Étant donné un visiteur inscrit comme "médiateur"
* Quand ce visiteur consulte le plan du site
* Alors le plan du site contient "/coop/mes-activites/cra/collectif"
* Et le plan du site ne contient pas "/coop/mon-equipe"
* Et le plan du site ne contient pas "/administration/utilisateurs"

### Scénario: Un coordinateur voit son équipe

* Étant donné un visiteur inscrit comme "coordinateur"
* Quand ce visiteur consulte le plan du site
* Alors le plan du site contient "/coop/mon-equipe"
* Et le plan du site ne contient pas "/coop/mes-beneficiaires"

### Scénario: Un compte d'administration voit l'administration

* Étant donné un visiteur inscrit comme "administrateur"
* Quand ce visiteur consulte le plan du site
* Alors le plan du site contient "/administration/utilisateurs"
* Et le plan du site ne contient pas "/coop/mes-activites"
