'use client'
import { type ReactNode, useRef } from 'react'
import { CaptureButton } from '@/libraries/ui/components'
import { BlocCapturable } from './BlocCapturable'
import { LieuxEtCommunes } from './LieuxEtCommunes'
import { ThematiquesDesAccompagnements } from './ThematiquesDesAccompagnements'

export const SectionActivites = ({
  wording = 'personnel',
  canManageTags = false,
  types,
  thematiques,
  demarches,
  tags,
  materiels,
  canauxEtDurees,
  lieux,
  communes,
}: {
  wording?: 'personnel' | 'generique' | undefined
  canManageTags?: boolean | undefined
  types: ReactNode
  thematiques: ReactNode
  demarches: ReactNode
  tags: ReactNode
  materiels: ReactNode
  canauxEtDurees: ReactNode
  lieux?: ReactNode
  communes?: ReactNode
}) => {
  const captureCreneauxAccompagnementsRef = useRef<HTMLDivElement | null>(null)

  return (
    <>
      <h2 className="fr-h5 fr-text-mention--grey">
        <span className="ri-service-line fr-mr-1w" aria-hidden />
        Statistiques sur{' '}
        {wording === 'personnel'
          ? 'vos accompagnements'
          : 'les accompagnements'}
      </h2>
      <BlocCapturable
        className="fr-background-alt--blue-france fr-px-8v fr-py-6v fr-mb-3w fr-border-radius--16 fr-grid-row fr-flex-gap-12v fr-position-relative"
        nomDeLaCapture="types-accompagnements"
        titreDeLaCapture="Télécharger l’image des types d’accompagnements"
      >
        {types}
      </BlocCapturable>
      <ThematiquesDesAccompagnements
        thematiques={thematiques}
        demarches={demarches}
        tags={tags}
        canManageTags={canManageTags}
      />
      <BlocCapturable
        className="fr-border fr-p-8v fr-pb-10v fr-mb-3w fr-border-radius--16 fr-background-default--grey fr-border-radius--16 fr-position-relative"
        nomDeLaCapture="meteriel-accompagnements"
        titreDeLaCapture="Télécharger l’image des matériels utilisés lors des accompagnements"
      >
        {materiels}
      </BlocCapturable>
      <div
        ref={captureCreneauxAccompagnementsRef}
        className="fr-border fr-p-4w fr-background-default--grey fr-border-radius--16 fr-position-relative"
      >
        <div className="fr-flex fr-flex-wrap fr-flex-gap-16v">
          {canauxEtDurees}
        </div>
        {(Boolean(lieux) || Boolean(communes)) && (
          <LieuxEtCommunes lieux={lieux} communes={communes} />
        )}
        <span className="fr-no-print fr-position-absolute fr-top-0 fr-right-0 fr-p-4v">
          <CaptureButton
            captureRef={captureCreneauxAccompagnementsRef}
            captureName="creneaux-accompagnements"
            title="Télécharger l’image des créneaux d’accompagnements"
            iconId="fr-icon-download-line"
            size="small"
            priority="tertiary no outline"
          />
        </span>
      </div>
    </>
  )
}
