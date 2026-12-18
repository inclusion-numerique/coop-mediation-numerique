'use client'

import { ServiceInclusionNumeriqueTitle } from '@/features/lieux-activite/ui/components/ServiceInclusionNumeriqueTitle'
import { withForm } from '@/libraries/formulaire/hooks'
import { CompleteFields } from '@/libraries/ui/form'
import { creerLieuActiviteFormOptions } from '../creer-lieu-activite.form-options'
import { ModalitesAccesAuServiceFields } from './ModalitesAccesAuServiceFields'
import { ServicesEtAccompagnementFields } from './ServicesEtAccompagnementFields'
import { TypesDePublicsAccueillisFields } from './TypesDePublicsAccueillisFields'

const proprietes: { isPending: boolean } = { isPending: false }

export const ServiceDInclusionNumeriqueFields = withForm({
  ...creerLieuActiviteFormOptions,
  props: proprietes,
  render: ({ form, isPending }) => (
    <>
      <ServiceInclusionNumeriqueTitle />
      <hr className="fr-separator-1px" />
      <div className="fr-px-4w">
        <CompleteFields
          id="services-et-accompagnement"
          defaultCanComplete
          title="Services & types d’accompagnement"
          description="Renseignez ici les services et les types d’accompagnements proposés dans ce lieu."
        >
          <ServicesEtAccompagnementFields form={form} isPending={isPending} />
        </CompleteFields>
        <hr className="fr-separator-1px" />
        <CompleteFields
          id="modalites-acces-au-service"
          title="Modalités d’accès au service"
          description="Indiquez comment bénéficier des services d’inclusion numérique."
        >
          <ModalitesAccesAuServiceFields form={form} isPending={isPending} />
        </CompleteFields>
        <hr className="fr-separator-1px" />
        <CompleteFields
          id="types-publics-accueillis"
          title="Types de publics accueillis"
          description="Indiquez si ce lieu accueille des publics spécifiques."
        >
          <TypesDePublicsAccueillisFields form={form} isPending={isPending} />
        </CompleteFields>
      </div>
    </>
  ),
})
