'use client'

import Button from '@codegouvfr/react-dsfr/Button'
import classNames from 'classnames'
import type { FormEventHandler } from 'react'
import { rechercheLibre } from '@/libraries/etat-d-url'
import { useFiltre } from '@/libraries/etat-d-url/filtres'

const RechercheEmployeuses = () => {
  const [{ recherche }, ecrire] = useFiltre(rechercheLibre.parametres)

  const onSubmit: FormEventHandler<HTMLFormElement> = (event) => {
    event.preventDefault()
    event.stopPropagation()
    const saisie = new FormData(event.currentTarget).get('recherche')
    ecrire({ recherche: typeof saisie === 'string' ? saisie.trim() : '' })
  }

  return (
    <form noValidate onSubmit={onSubmit} className="fr-width-full">
      <search className={classNames('fr-search-bar fr-search-bar--lg')}>
        <label className="fr-sr-only" htmlFor="recherche">
          Rechercher une structure employeuse
        </label>
        <input
          key={recherche}
          defaultValue={recherche}
          className="fr-input fr-input--white"
          id="recherche"
          type="search"
          name="recherche"
          placeholder="Rechercher une structure employeuse par nom, SIRET ou adresse"
        />

        <Button type="submit">Rechercher</Button>
      </search>
    </form>
  )
}

export default RechercheEmployeuses
