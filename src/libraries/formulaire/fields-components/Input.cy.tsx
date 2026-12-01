import { useStore } from '@tanstack/react-form'
import { useAppForm } from '../hooks'

type Saisie = { readonly nombre: number | undefined }

const saisieDeDepart: Saisie = { nombre: 3 }

const SaisieDUnNombre = () => {
  const form = useAppForm({ defaultValues: saisieDeDepart })
  const nombre = useStore(form.store, (state) => state.values.nombre)

  return (
    <form.AppForm>
      <form.AppField name="nombre">
        {(field) => (
          <field.Input
            isPending={false}
            label="Nombre"
            nativeInputProps={{ type: 'number' }}
          />
        )}
      </form.AppField>
      <output>{typeof nombre}</output>
    </form.AppForm>
  )
}

describe('<Input />', () => {
  it('émet un nombre quand un champ numérique est saisi', () => {
    cy.mount(<SaisieDUnNombre />)

    cy.get('input').clear().type('12')

    cy.get('output').should('have.text', 'number')
  })

  it('émet une valeur absente quand un champ numérique est vidé', () => {
    cy.mount(<SaisieDUnNombre />)

    cy.get('input').clear()

    cy.get('output').should('have.text', 'undefined')
  })
})
