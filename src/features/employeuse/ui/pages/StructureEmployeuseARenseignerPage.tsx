import Notice from '@codegouvfr/react-dsfr/Notice'
import type { ReactNode } from 'react'
import { contentId } from '@/libraries/liens-d-evitement'
import { SkipLinksPortal } from '@/libraries/liens-d-evitement/composants'
import { IconInSquare } from '@/libraries/ui/components'

const StructureEmployeuseARenseignerPage = ({
  motif,
  renseignement,
}: {
  motif: string
  renseignement: ReactNode
}) => (
  <div className="fr-container fr-container--800">
    <SkipLinksPortal />
    <main id={contentId} className="fr-mb-16w">
      <div className="fr-flex fr-flex-wrap fr-direction-row fr-align-items-center fr-flex-gap-4v fr-my-12v">
        <IconInSquare iconId="fr-icon-building-line" />
        <h1 className="fr-page-title fr-m-0">
          Renseignez votre structure employeuse
        </h1>
      </div>
      <Notice
        className="fr-mb-6v"
        title={`${motif} nécessite de savoir où vous exercez.`}
        description="Votre structure employeuse est l’organisation de votre compte ProConnect."
      />
      {renseignement}
    </main>
  </div>
)

export default StructureEmployeuseARenseignerPage
