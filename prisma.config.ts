import { defineConfig } from 'prisma/config'

export default defineConfig({
  schema: 'prisma/schema.prisma',
  experimental: { externalTables: true },
  tables: {
    external: [
      'main.structure_administrative',
      'main.adresse',
      'main.personne',
      'main.personne_affectations_emploi',
      'main.contrat',
      'main.formation',
      'main.poste',
      'main.lieu_inclusion',
    ],
  },
  enums: {
    external: [
      'main.service',
      'main.typologie',
      'main.modalite_acces',
      'main.modalite_accompagnement',
      'main.frais_a_charge',
      'main.itinerance',
      'main.public_specifiquement_adresse',
      'main.prise_en_charge_specifique',
      'main.formation_label',
      'main.dispositif_programme_national',
    ],
  },
  migrations: {
    path: 'prisma/migrations',
  },
  datasource: {
    url: process.env.DATABASE_URL ?? '',
  },
})
