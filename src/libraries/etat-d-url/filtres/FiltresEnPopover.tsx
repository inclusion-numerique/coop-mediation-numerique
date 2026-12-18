'use client'

import { type ReactNode, useState } from 'react'
import { Popover } from '@/libraries/ui/primitives'
import type { FiltreQuelconque } from '../definition'
import { ChampsDeFiltres } from './conteneur-de-filtres'
import { FilterFooter } from './FilterFooter'
import { useRegistreDeFiltres } from './registre-de-filtres'
import TriggerButton from './TriggerButton'
import { useEtiquettesActives } from './use-etiquettes-actives'

const avecLesChoix = (nom: string, choix: readonly string[]) =>
  choix.length === 0 ? undefined : `${nom} : ${choix.join(', ')}`

export const FiltresEnPopover = ({
  titre,
  filtres,
  resume,
  choix,
  nomDuBouton = avecLesChoix,
  objet,
  largeur,
  children,
}: {
  titre: string
  filtres: readonly FiltreQuelconque[]
  resume?: (libelles: readonly string[]) => string
  choix?: readonly string[] | undefined
  nomDuBouton?: (
    affiche: string,
    choix: readonly string[],
  ) => string | undefined
  objet?: string | undefined
  largeur?: number
  children: ReactNode
}) => {
  const registre = useRegistreDeFiltres()
  const [ouvert, setOuvert] = useState(false)
  const actives = useEtiquettesActives(filtres)

  const affiche =
    actives.length === 0
      ? titre
      : (resume?.(actives) ?? `${titre} · ${actives.length}`)
  const nommes = choix ?? actives
  const choixAJour = nommes.length === actives.length ? nommes : []

  const fermerApres = (action: () => void) => () => {
    action()
    setOuvert(false)
  }

  return (
    <Popover
      titre={titre}
      open={ouvert}
      onOpenChange={setOuvert}
      onInteractOutside={fermerApres(registre.valider)}
      onEscapeKeyDown={fermerApres(registre.valider)}
      trigger={
        <TriggerButton
          isOpen={ouvert}
          isFilled={actives.length > 0}
          nom={nomDuBouton(affiche, choixAJour)}
        >
          {affiche}
        </TriggerButton>
      }
    >
      <ChampsDeFiltres registre={registre}>
        <form
          noValidate
          style={
            largeur === undefined
              ? undefined
              : { width: largeur, maxWidth: '100%' }
          }
          action={fermerApres(registre.valider)}
        >
          {children}
          <FilterFooter
            objet={objet}
            onClearFilters={fermerApres(registre.effacer)}
          />
        </form>
      </ChampsDeFiltres>
    </Popover>
  )
}
