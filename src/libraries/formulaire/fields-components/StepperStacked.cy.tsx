import { useStore } from '@tanstack/react-form'
import { useAppForm } from '../hooks'

type Saisie = { readonly nombre: number | undefined }

const saisieDeDepart: Saisie = { nombre: 3 }

const SaisieAuStepperEmpile = () => {
  const form = useAppForm({ defaultValues: saisieDeDepart })
  const nombre = useStore(form.store, (state) => state.values.nombre)

  return (
    <form.AppForm>
      <form.AppField name="nombre">
        {(field) => (
          <field.StepperStacked
            isPending={false}
            label="Nombre"
            addTitle="Ajouter"
            removeTitle="Retirer"
            max={10}
          />
        )}
      </form.AppField>
      <output>{String(nombre)}</output>
    </form.AppForm>
  )
}

describe('<StepperStacked />', () => {
  it('repart de zéro quand le champ vidé est incrémenté', () => {
    cy.mount(<SaisieAuStepperEmpile />)

    cy.get('input').clear()
    cy.get('button[title="Ajouter"]').click()

    cy.get('output').should('have.text', '1')
  })

  it('empêche de décrémenter le champ vidé', () => {
    cy.mount(<SaisieAuStepperEmpile />)

    cy.get('input').clear()

    cy.get('button[title="Retirer"]').should('be.disabled')
  })
})
