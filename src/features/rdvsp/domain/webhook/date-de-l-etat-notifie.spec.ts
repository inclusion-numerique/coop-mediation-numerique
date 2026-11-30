import { describe, expect, it } from 'vitest'
import {
  type DatesDeLaNotification,
  dateDeLaModification,
  dateDeLEtatNotifie,
} from './date-de-l-etat-notifie'

const calculeeLe = new Date('2026-11-30T10:00:02.000Z')
const survenueLe = new Date('2026-11-30T10:00:01.000Z')
const horodatage = new Date('2026-11-30T10:00:00.000Z')

describe('dateDeLEtatNotifie', () => {
  it.each<[string, DatesDeLaNotification, Date | null]>([
    [
      'l’instant où RDV a lu l’état envoyé',
      { calculeeLe, survenueLe, horodatage },
      calculeeLe,
    ],
    [
      'à défaut, l’instant de la modification',
      { calculeeLe: null, survenueLe, horodatage },
      survenueLe,
    ],
    [
      'à défaut, l’ancien horodatage',
      { calculeeLe: null, survenueLe: null, horodatage },
      horodatage,
    ],
    [
      'aucune date sans aucun horodatage',
      { calculeeLe: null, survenueLe: null, horodatage: null },
      null,
    ],
  ])('retient %s', (_, dates, attendu) => {
    expect(dateDeLEtatNotifie(dates)).toStrictEqual(attendu)
  })
})

describe('dateDeLaModification', () => {
  it.each<[string, Omit<DatesDeLaNotification, 'calculeeLe'>, Date | null]>([
    ['l’instant de la modification', { survenueLe, horodatage }, survenueLe],
    [
      'à défaut, l’ancien horodatage',
      { survenueLe: null, horodatage },
      horodatage,
    ],
    [
      'aucune date sans horodatage',
      { survenueLe: null, horodatage: null },
      null,
    ],
  ])('retient %s', (_, dates, attendu) => {
    expect(dateDeLaModification(dates)).toStrictEqual(attendu)
  })
})
