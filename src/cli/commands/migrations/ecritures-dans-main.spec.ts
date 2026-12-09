import { describe, expect, it } from 'vitest'
import { ecrituresDansMain } from './ecritures-dans-main'

describe('les écritures d’une migration dans le schéma main', () => {
  it('laisse passer une migration qui ne touche que coop', async () => {
    expect(
      await ecrituresDansMain(
        'ALTER TABLE "coop"."accounts" ADD COLUMN "essai" TEXT;',
      ),
    ).toEqual([])
  })

  it('refuse de créer une table dans main', async () => {
    expect(
      await ecrituresDansMain('CREATE TABLE main.essai (id integer);'),
    ).toHaveLength(1)
  })

  it('refuse de modifier une table de main', async () => {
    expect(
      await ecrituresDansMain(
        'ALTER TABLE "main"."personne" DROP COLUMN "is_visible";',
      ),
    ).toHaveLength(1)
  })

  it('refuse de supprimer une table de main', async () => {
    expect(await ecrituresDansMain('DROP TABLE main.personne;')).toHaveLength(1)
  })

  it('refuse d’indexer une table de main', async () => {
    expect(
      await ecrituresDansMain('CREATE INDEX essai ON main.personne (nom);'),
    ).toHaveLength(1)
  })

  it('refuse de créer un enum dans main', async () => {
    expect(
      await ecrituresDansMain("CREATE TYPE main.essai AS ENUM ('a', 'b');"),
    ).toHaveLength(1)
  })

  it('refuse d’ajouter une valeur à un enum de main', async () => {
    expect(
      await ecrituresDansMain(
        'ALTER TYPE "main"."formation_label" ADD VALUE \'Nouveau\';',
      ),
    ).toHaveLength(1)
  })

  it('refuse de supprimer un enum de main', async () => {
    expect(await ecrituresDansMain('DROP TYPE main.typologie;')).toHaveLength(1)
  })

  it('refuse de créer une fonction dans main', async () => {
    expect(
      await ecrituresDansMain(
        'CREATE FUNCTION main.essai() RETURNS integer LANGUAGE sql AS $$ SELECT 1 $$;',
      ),
    ).toHaveLength(1)
  })

  it('refuse de créer une vue dans main', async () => {
    expect(
      await ecrituresDansMain(
        'CREATE VIEW main.essai AS SELECT id FROM coop.users;',
      ),
    ).toHaveLength(1)
  })

  it('refuse d’accorder des droits sur une table de main', async () => {
    expect(
      await ecrituresDansMain('GRANT SELECT ON main.personne TO coop;'),
    ).toHaveLength(1)
  })

  it('refuse de toucher au schéma main lui-même', async () => {
    expect(
      await ecrituresDansMain('GRANT CREATE ON SCHEMA main TO coop;'),
    ).toHaveLength(1)
  })

  it('refuse d’insérer dans une table de main', async () => {
    expect(
      await ecrituresDansMain(
        "INSERT INTO main.adresse (nom_voie) VALUES ('a');",
      ),
    ).toHaveLength(1)
  })

  it('refuse de mettre à jour une table de main', async () => {
    expect(
      await ecrituresDansMain("UPDATE main.personne SET nom = 'a';"),
    ).toHaveLength(1)
  })

  it('refuse de supprimer des lignes de main', async () => {
    expect(await ecrituresDansMain('DELETE FROM main.personne;')).toHaveLength(
      1,
    )
  })

  it('refuse de vider une table de main', async () => {
    expect(await ecrituresDansMain('TRUNCATE main.personne;')).toHaveLength(1)
  })

  it('refuse une écriture dans main cachée dans une expression de table', async () => {
    expect(
      await ecrituresDansMain(
        'WITH effaces AS (DELETE FROM main.personne RETURNING id) SELECT count(*) FROM effaces;',
      ),
    ).toHaveLength(1)
  })

  it('refuse d’appeler une fonction de main, qui peut y écrire', async () => {
    expect(
      await ecrituresDansMain(
        "SELECT main.trouver_ou_creer_adresse_lieu('a', '75001', 'Paris', '75101');",
      ),
    ).toHaveLength(1)
  })

  it('refuse un bloc DO qui mentionne main, faute de pouvoir l’analyser', async () => {
    expect(
      await ecrituresDansMain(
        "DO $$ BEGIN EXECUTE 'ALTER TABLE main.personne ADD COLUMN x int'; END $$;",
      ),
    ).toHaveLength(1)
  })

  it('refuse une fonction de coop dont le corps mentionne main', async () => {
    expect(
      await ecrituresDansMain(
        'CREATE FUNCTION coop.essai() RETURNS void LANGUAGE sql AS $$ DELETE FROM main.personne $$;',
      ),
    ).toHaveLength(1)
  })

  it('laisse passer un bloc DO qui ne mentionne pas main', async () => {
    expect(
      await ecrituresDansMain(
        'DO $$ BEGIN UPDATE coop.users SET name = name; END $$;',
      ),
    ).toEqual([])
  })

  it('laisse une mise à jour de coop lire main', async () => {
    expect(
      await ecrituresDansMain(
        'UPDATE coop.users u SET name = p.nom FROM main.personne p WHERE p.coop_id = u.id;',
      ),
    ).toEqual([])
  })

  it('laisse une insertion dans coop lire main', async () => {
    expect(
      await ecrituresDansMain(
        'INSERT INTO coop.tags (nom) SELECT nom FROM main.personne JOIN main.adresse a ON true;',
      ),
    ).toEqual([])
  })

  it('laisse une suppression dans coop lire main', async () => {
    expect(
      await ecrituresDansMain(
        'DELETE FROM coop.users u USING main.personne p WHERE p.coop_id = u.id;',
      ),
    ).toEqual([])
  })

  it('laisse une table de coop référencer une table de main', async () => {
    expect(
      await ecrituresDansMain(
        'ALTER TABLE "coop"."activites" ADD CONSTRAINT "fk" FOREIGN KEY ("structure_employeuse_main_id") REFERENCES "main"."structure_administrative"("id");',
      ),
    ).toEqual([])
  })

  it('laisse une colonne de coop prendre un type de main', async () => {
    expect(
      await ecrituresDansMain(
        'ALTER TABLE coop.lieu_inclusion ADD COLUMN essai main.typologie[];',
      ),
    ).toEqual([])
  })

  it('laisse une reprise de coop convertir vers un type de main', async () => {
    expect(
      await ecrituresDansMain(
        "UPDATE coop.lieu_inclusion SET nom = 'ACI'::main.typologie::text;",
      ),
    ).toEqual([])
  })

  it('indique la ligne de l’instruction refusée', async () => {
    expect(
      await ecrituresDansMain(
        'ALTER TABLE coop.users ADD COLUMN a int;\n\nDROP TABLE main.personne;',
      ),
    ).toEqual([{ ligne: 3, instruction: 'DROP TABLE main.personne' }])
  })

  it('indique la ligne de l’instruction, après ses commentaires', async () => {
    expect(
      await ecrituresDansMain(
        'ALTER TABLE coop.users ADD COLUMN a int;\n-- Une explication\n/* sur deux\nlignes */\nDROP TABLE main.personne;',
      ),
    ).toEqual([{ ligne: 5, instruction: 'DROP TABLE main.personne' }])
  })

  it('refuse un fichier que PostgreSQL ne saurait pas lire', async () => {
    expect(await ecrituresDansMain('ALTER TABLE ;')).toHaveLength(1)
  })
})
