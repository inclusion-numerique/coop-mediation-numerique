import { useStore } from '@tanstack/react-form'
import { useAppForm } from '../hooks'

type Saisie = { readonly nombre: number | undefined }

const saisieDeDepart: Saisie = { nombre: 3 }

const SaisieAuStepper = ({ max, step }: { max?: number; step?: number }) => {
  const form = useAppForm({ defaultValues: saisieDeDepart })
  const nombre = useStore(form.store, (state) => state.values.nombre)

  return (
    <form.AppForm>
      <form.AppField name="nombre">
        {(field) => (
          <field.Stepper
            isPending={false}
            label="Nombre"
            addTitle="Ajouter"
            removeTitle="Retirer"
            max={max}
            step={step}
          />
        )}
      </form.AppField>
      <output>{String(nombre)}</output>
    </form.AppForm>
  )
}

describe('<Stepper />', () => {
  it('repart de zéro quand le champ vidé est incrémenté', () => {
    cy.mount(<SaisieAuStepper />)

    cy.get('input').clear()
    cy.get('button[title="Ajouter"]').click()

    cy.get('output').should('have.text', '1')
  })

  it('repart de zéro quand le champ vidé est incrémenté jusqu’à un maximum', () => {
    cy.mount(<SaisieAuStepper max={10} />)

    cy.get('input').clear()
    cy.get('button[title="Ajouter"]').click()

    cy.get('output').should('have.text', '1')
  })

  it('reste au minimum quand le champ vidé est décrémenté', () => {
    cy.mount(<SaisieAuStepper />)

    cy.get('input').clear()
    cy.get('button[title="Retirer"]').click()

    cy.get('output').should('have.text', '0')
  })

  it('avance du pas demandé', () => {
    cy.mount(<SaisieAuStepper step={5} />)

    cy.get('button[title="Ajouter"]').click()

    cy.get('output').should('have.text', '8')
  })
})
