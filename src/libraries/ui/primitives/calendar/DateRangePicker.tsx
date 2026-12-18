'use client'

import { format } from 'date-fns/format'
import { fr } from 'date-fns/locale/fr'
import { startOfMonth } from 'date-fns/startOfMonth'
import { subMonths } from 'date-fns/subMonths'
import { type ComponentProps, createContext, useContext } from 'react'
import {
  type DateRange,
  DayPicker,
  type DayPickerProps,
  type Modifiers,
  useDayPicker,
} from 'react-day-picker'
import { fr as francais } from 'react-day-picker/locale'

export type { DateRange } from 'react-day-picker'

const formatWeekdayName = (date: Date) =>
  format(date, 'EEEEE', { locale: fr }).toUpperCase()

const premierMoisAffichant = (fin: Date) => subMonths(startOfMonth(fin), 1)

type CustomNavProps = {
  selected?: DateRange | undefined
  minDate?: Date | undefined
  defaultEndDate?: Date | undefined
}

const BornesDeLaNavigation = createContext<CustomNavProps>({})

const CustomNav = () => {
  const { selected, minDate, defaultEndDate } = useContext(BornesDeLaNavigation)
  const { goToMonth, previousMonth, nextMonth, months } = useDayPicker()

  const firstDisplayedMonth = months[0]?.date
  const lastDisplayedMonth = months.at(-1)?.date

  const targetStart = selected?.from ?? minDate
  const targetEnd = selected?.to ?? defaultEndDate

  const canGoToStart =
    targetStart &&
    firstDisplayedMonth &&
    startOfMonth(firstDisplayedMonth) > startOfMonth(targetStart)

  const canGoToEnd =
    targetEnd &&
    lastDisplayedMonth &&
    startOfMonth(lastDisplayedMonth) < startOfMonth(targetEnd)

  const goToSelectionStart = () => {
    if (!(targetStart && canGoToStart)) {
      return
    }
    goToMonth(startOfMonth(targetStart))
  }

  const goToSelectionEnd = () => {
    if (!(targetEnd && canGoToEnd)) {
      return
    }
    goToMonth(premierMoisAffichant(targetEnd))
  }

  return (
    <div className="selecteur-de-periode__fleches fr-flex fr-justify-content-space-between fr-width-full fr-text-label--blue-france">
      <div>
        <button
          type="button"
          className="selecteur-de-periode__navigation fr-px-1v"
          onClick={goToSelectionStart}
          aria-disabled={!canGoToStart}
          aria-label="Aller au début de la sélection"
        >
          <span className="ri-arrow-left-double-line" />
        </button>
        <button
          type="button"
          className="selecteur-de-periode__navigation fr-px-1v"
          onClick={() => previousMonth && goToMonth(previousMonth)}
          aria-disabled={!previousMonth}
          aria-label="Mois précédent"
        >
          <span className="ri-arrow-left-s-line" />
        </button>
      </div>
      <div>
        <button
          type="button"
          className="selecteur-de-periode__navigation fr-px-1v"
          onClick={() => nextMonth && goToMonth(nextMonth)}
          aria-disabled={!nextMonth}
          aria-label="Mois suivant"
        >
          <span className="ri-arrow-right-s-line" />
        </button>
        <button
          type="button"
          className="selecteur-de-periode__navigation fr-px-1v"
          onClick={goToSelectionEnd}
          aria-disabled={!canGoToEnd}
          aria-label="Aller à la fin de la sélection"
        >
          <span className="ri-arrow-right-double-line" />
        </button>
      </div>
    </div>
  )
}

type Surcharges = NonNullable<DayPickerProps['components']>
type Surcharge<C extends keyof Surcharges> = ComponentProps<
  NonNullable<Surcharges[C]>
>

const BorneDuMois = createContext('début')

const EnTeteDuMois = ({
  calendarMonth: _,
  displayIndex,
  ...props
}: Surcharge<'MonthCaption'>) => (
  <BorneDuMois value={displayIndex === 0 ? 'début' : 'fin'}>
    <div {...props} />
  </BorneDuMois>
)

const ListeDesMois = (props: Surcharge<'MonthsDropdown'>) => {
  const { components } = useDayPicker()
  const borne = useContext(BorneDuMois)

  return (
    <components.Dropdown
      {...props}
      aria-label={`Choisir le mois de ${borne} de la période`}
    />
  )
}

const ListeDesAnnees = (props: Surcharge<'YearsDropdown'>) => {
  const { components } = useDayPicker()
  const borne = useContext(BorneDuMois)

  return (
    <components.Dropdown
      {...props}
      aria-label={`Choisir l’année de ${borne} de la période`}
    />
  )
}

const EnTetesDesJours = (props: Surcharge<'Weekdays'>) => (
  <thead>
    <tr {...props} />
  </thead>
)

const avecMajuscule = (mot = '') =>
  `${mot.charAt(0).toUpperCase()}${mot.slice(1)}`

const EnTeteDuJour = (props: Surcharge<'Weekday'>) => (
  <th {...props} abbr={avecMajuscule(props['aria-label'])} />
)

const CaseDuJour = ({
  day: _,
  modifiers: __,
  role: ___,
  ...props
}: Surcharge<'Day'>) => <td {...props} />

const borneDuJour = ({ range_start, range_end }: Modifiers) => {
  if (range_start && range_end) {
    return ', début et fin de la période'
  }
  if (range_start) {
    return ', début de la période'
  }
  if (range_end) {
    return ', fin de la période'
  }
  return ''
}

const annonceDuJour = (date: Date, modifiers: Modifiers) =>
  [
    modifiers['today'] && 'Aujourd’hui, ',
    format(date, 'PPPP', { locale: fr }),
    modifiers['selected'] && ', sélectionné',
    borneDuJour(modifiers),
  ]
    .filter(Boolean)
    .join('')

export type DateRangePickerProps = {
  value?: DateRange | undefined
  onChange?: ((range: DateRange | undefined) => void) | undefined
  minDate?: Date | undefined
  maxDate?: Date | undefined
  defaultEndDate?: Date | undefined
}

const moisAffichePourLaFin = (fin: Date | undefined) =>
  fin === undefined ? {} : { defaultMonth: premierMoisAffichant(fin) }

export const DateRangePicker = ({
  value,
  onChange,
  minDate,
  maxDate,
  defaultEndDate,
}: DateRangePickerProps) => (
  <BornesDeLaNavigation value={{ selected: value, minDate, defaultEndDate }}>
    <DayPicker
      className="fr-position-relative"
      mode="range"
      {...(value === undefined ? {} : { selected: value })}
      {...(onChange === undefined ? {} : { onSelect: onChange })}
      numberOfMonths={2}
      locale={francais}
      {...moisAffichePourLaFin(value?.to ?? defaultEndDate)}
      captionLayout="dropdown"
      {...(minDate === undefined ? {} : { startMonth: minDate })}
      {...(maxDate === undefined ? {} : { endMonth: maxDate })}
      disabled={[
        ...(minDate ? [{ before: minDate }] : []),
        ...(maxDate ? [{ after: maxDate }] : []),
      ]}
      showOutsideDays={false}
      formatters={{ formatWeekdayName }}
      labels={{
        labelDayButton: annonceDuJour,
      }}
      components={{
        MonthCaption: EnTeteDuMois,
        MonthsDropdown: ListeDesMois,
        YearsDropdown: ListeDesAnnees,
        Weekdays: EnTetesDesJours,
        Weekday: EnTeteDuJour,
        Day: CaseDuJour,
        Nav: CustomNav,
      }}
      classNames={{
        root: 'selecteur-de-periode',
        months:
          'fr-flex fr-direction-column fr-direction-md-row fr-flex-gap-6v',
        month: 'fr-flex fr-direction-column fr-flex-gap-1v',
        month_caption: 'fr-flex fr-justify-content-center',
        caption_label: 'fr-display-none',
        dropdowns: 'fr-flex fr-flex-gap-1v fr-align-items-center',
        dropdown: 'selecteur-de-periode__liste-deroulante',
        weekdays: 'fr-flex',
        weekday:
          'fr-flex fr-align-items-center fr-justify-content-center fr-text--bold fr-text--uppercase selecteur-de-periode__jour-de-la-semaine',
        weeks: 'fr-flex fr-direction-column',
        week: 'fr-flex',
        day: 'fr-flex fr-align-items-center fr-justify-content-center selecteur-de-periode__jour',
        day_button: 'selecteur-de-periode__bouton-du-jour',
        selected: 'selecteur-de-periode__jour--selectionne',
        range_start: 'selecteur-de-periode__jour--debut',
        range_end: 'selecteur-de-periode__jour--fin',
        range_middle: 'selecteur-de-periode__jour--milieu',
        today: 'selecteur-de-periode__jour--aujourd-hui',
        outside: 'selecteur-de-periode__jour--hors-du-mois',
        disabled: 'selecteur-de-periode__jour--desactive',
      }}
    />
  </BornesDeLaNavigation>
)
