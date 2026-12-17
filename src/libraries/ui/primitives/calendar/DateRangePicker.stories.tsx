import type { Meta, StoryObj } from '@storybook/react'
import { expect } from 'storybook/test'
import { DateRangePicker } from './DateRangePicker'

const meta: Meta<typeof DateRangePicker> = {
  title: 'Librairies/ui/Primitives/DateRangePicker',
  component: DateRangePicker,
}

export default meta

type Story = StoryObj<typeof DateRangePicker>

export const Nominal: Story = {
  name: 'Période choisie',
  args: {
    value: {
      from: new Date('2026-01-12T12:00:00.000Z'),
      to: new Date('2026-02-06T12:00:00.000Z'),
    },
  },
}

export const SansPeriode: Story = {
  name: 'Dates bornées, sans période choisie',
  args: {
    minDate: new Date('2026-01-05T12:00:00.000Z'),
    maxDate: new Date('2026-02-20T12:00:00.000Z'),
  },
}

export const RetourALaSelection: Story = {
  name: 'Après avoir changé de mois, on revient au début de la sélection',
  tags: ['interaction'],
  args: Nominal.args ?? {},
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Mois suivant' }))
    await expect(
      canvas.queryByRole('grid', { name: 'janvier 2026' }),
    ).not.toBeInTheDocument()
    await userEvent.click(
      canvas.getByRole('button', { name: 'Aller au début de la sélection' }),
    )

    await expect(
      canvas.getByRole('grid', { name: 'janvier 2026' }),
    ).toBeVisible()
  },
}

export const ChoixDuMois: Story = {
  name: 'Les listes distinguent le début et la fin de la période',
  tags: ['interaction'],
  args: Nominal.args ?? {},
  play: async ({ canvas }) => {
    await expect(
      canvas
        .getAllByRole('combobox')
        .map((liste) => liste.getAttribute('aria-label')),
    ).toEqual([
      'Choisir le mois de début de la période',
      'Choisir l’année de début de la période',
      'Choisir le mois de fin de la période',
      'Choisir l’année de fin de la période',
    ])
  },
}

export const PremierMoisAuClavier: Story = {
  name: 'Arriver au premier mois garde le focus sur le bouton',
  tags: ['interaction'],
  args: {
    ...Nominal.args,
    minDate: new Date('2025-12-01T12:00:00.000Z'),
  },
  play: async ({ canvas, userEvent }) => {
    const precedent = canvas.getByRole('button', { name: 'Mois précédent' })
    precedent.focus()
    await userEvent.keyboard('{Enter}')

    await expect(
      canvas.getByRole('grid', { name: 'décembre 2025' }),
    ).toBeVisible()
    await expect(precedent).toHaveFocus()
  },
}

export const BornesAnnoncees: Story = {
  name: 'Le premier et le dernier jour sont annoncés comme bornes',
  tags: ['interaction'],
  args: Nominal.args ?? {},
  play: async ({ canvas }) => {
    await expect(
      canvas
        .getAllByRole('button', { name: /de la période$/ })
        .map((jour) => jour.getAttribute('aria-label')),
    ).toEqual([
      'lundi 12 janvier 2026, sélectionné, début de la période',
      'vendredi 6 février 2026, sélectionné, fin de la période',
    ])
  },
}

export const JoursDeLaSemaine: Story = {
  name: 'Les jours de la semaine sont des en-têtes lisibles',
  tags: ['interaction'],
  args: Nominal.args ?? {},
  play: async ({ canvas }) => {
    await expect(
      canvas.getAllByRole('columnheader', { name: 'lundi' })[0],
    ).toHaveAttribute('abbr', 'Lundi')
  },
}

export const FlechesHorsNavigation: Story = {
  name: 'Les flèches ne forment pas une zone de navigation',
  tags: ['interaction'],
  args: Nominal.args ?? {},
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('navigation')).not.toBeInTheDocument()
  },
}

const ESPACEMENT =
  '@scope { * { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; } }'

const cadre = (element: Element) => element.getBoundingClientRect()

const seRecouvrent = (a: Element, b: Element) =>
  cadre(a).left < cadre(b).right &&
  cadre(b).left < cadre(a).right &&
  cadre(a).top < cadre(b).bottom &&
  cadre(b).top < cadre(a).bottom

const debordeDeSaCase = (jour: Element) =>
  jour.scrollHeight > jour.clientHeight || jour.scrollWidth > jour.clientWidth

const nombreDeLignes = (element: Element) => {
  const plage = document.createRange()
  plage.selectNodeContents(element)
  return plage.getClientRects().length
}

export const TexteEspaceSurPetitEcran: Story = {
  name: 'Le texte espacé reste lisible dans 224 px',
  tags: ['interaction'],
  args: Nominal.args ?? {},
  decorators: [
    (Story) => (
      <div style={{ width: 224 }}>
        <style>{ESPACEMENT}</style>
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    const jours = canvas.getAllByRole('button', { name: /2026/ })
    await expect(
      jours.filter((jour) => nombreDeLignes(jour) > 1 || debordeDeSaCase(jour)),
    ).toEqual([])
  },
}

export const FlechesSansRecouvrement: Story = {
  name: 'Les flèches ne recouvrent pas le nom du mois',
  tags: ['interaction'],
  args: Nominal.args ?? {},
  globals: { viewport: { value: 'mobile1', isRotated: false } },
  decorators: TexteEspaceSurPetitEcran.decorators ?? [],
  play: async ({ canvas }) => {
    const fleches = canvas.getAllByRole('button', { name: /^(Aller|Mois)/ })
    const listes = canvas.getAllByRole('combobox')

    await expect(
      fleches.filter((fleche) =>
        listes.some((liste) => seRecouvrent(fleche, liste)),
      ),
    ).toEqual([])
  },
}
