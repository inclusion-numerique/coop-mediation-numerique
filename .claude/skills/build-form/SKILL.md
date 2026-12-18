---
name: build-form
description: >-
  Écrire un formulaire avec TanStack Form (libraries/formulaire, useAppForm) : adaptateurs de champs, logique
  entre champs, validation, soumission par server action injectée, et pièges connus.
---

# /build-form — formulaire TanStack Form (UI-3)

Argument : le **formulaire** à écrire (ou à réécrire). Références : `src/libraries/formulaire`
(`useAppForm`, `handle-submit`), un formulaire existant comme modèle (`CraIndividuelForm`), et
ADR-009 (`docs/decisions/`) pour le pourquoi.

## Construire

- **Valeurs et validation** : un schéma Zod dans `action/<ability>.validation.ts` décrit l'entrée de
  la server action. Le formulaire parle le vocabulaire du domaine ; la traduction se fait à une seule
  frontière.
- **Options** : `formOptions({ defaultValues: {} as TFormData, … })` — seule exception tolérée aux
  `as` (DV-8).
- **Champs** : `<form.AppField name="…">{(field) => <field.Input … />}</form.AppField>`, avec les
  adaptateurs enregistrés dans `use-app-form.ts` (`fieldComponents`).
- **Validation** : `validators: { onSubmit }` (pas `onChange` : `field.Input` n'attend pas
  `isTouched`, les erreurs apparaîtraient trop tôt).
- **Soumission** : la server action arrive par injection (`inject(KEY)`, ADR-006) ;
  `<form.AppForm><form noValidate onSubmit={handleSubmit(form)}>…` (`noValidate` en premier : le schéma valide, pas le navigateur) ; bouton `form.Submit` avec `isPending`
  (`useStore(form.store, (s) => s.isSubmitting)`).
- **Mise en forme** domaine → valeurs par défaut dans un **presenter pur** (UI-4), pas dans le
  composant ni la route.

## Logique entre champs
- Lire une valeur : `useStore(form.store, (s) => s.values.x)`.
- Réagir à un changement : `<form.AppField listeners={{ onChange }}>` + `form.setFieldValue`.

## Pièges connus
- **Champ numérique vidé** : l'adaptateur `Input` émet `undefined`, que le schéma traite avec
  `.optional()` ; pas d'écouteur de conversion (UI-6).
- **Champ requis** : `<RedAsterisk />` dans le label (l'`Input` DSFR n'a pas de prop `asterisk`, UI-5).
- **Champ sans adaptateur** : **point d'arrêt humain** — construire l'adaptateur d'abord, calqué sur
  le composant DSFR, l'enregistrer dans `use-app-form.ts` (lazy), puis l'utiliser.
- **Texte riche** : `field.RichTextarea` réutilise la barre d'outils de `libraries/ui` ; sa modale de
  lien est un formulaire natif, sans bibliothèque de formulaires.
- **exceljs sous Cucumber** : un classeur construit dans un code exercé par BDD fait
  `import Excel from 'exceljs'` (TS-6).
- **E2E Cypress** : cliquer le bouton de soumission, jamais `cy.get('form').submit()` (course avec le
  store TanStack).

## Étapes
1. **Inventaire des champs** → chacun a-t-il un adaptateur ? Sinon, arrêt humain.
2. **Écrire** le formulaire, extraire un presenter pur si mise en forme.
3. **Scénario** : couvrir la soumission dans le `.ability.md` de l'ability (TS-1).
4. **Auto-revue** (`convention-reviewer`) → `/gate` → PR. Vérifier le **build** de production si un
  barrel mélange client et serveur.
