import { parse } from 'libpg-query'

const RANG_DU_NOEUD_QUI_TYPE = -3
const LONGUEUR_MAXIMALE_D_UN_EXTRAIT = 160

const POINT_VIRGULE_FINAL = /;$/

export type EcritureDansMain = {
  readonly ligne: number
  readonly instruction: string
}

type Chemin = readonly (string | number)[]

type Noeud = unknown

type InstructionAnalysee = {
  readonly stmt: Record<string, Noeud>
  readonly stmt_location?: number
  readonly stmt_len?: number
}

const SCHEMA = 'main'

const LECTURES_DE_TABLE = new Set([
  'fromClause',
  'usingClause',
  'larg',
  'rarg',
  'pktable',
])

const NOEUDS_QUI_TYPENT = new Set(['ColumnDef', 'TypeCast'])

const CODE_PROCEDURAL = /(\bmain|"main")\s*\./i

const estObjet = (noeud: Noeud): noeud is Record<string, Noeud> =>
  typeof noeud === 'object' && noeud !== null && !Array.isArray(noeud)

const estNomDansMain = (noeud: Noeud): boolean =>
  Array.isArray(noeud) &&
  noeud.length >= 2 &&
  estObjet(noeud[0]) &&
  estObjet(noeud[0]['String']) &&
  noeud[0]['String']['sval'] === SCHEMA

const estTableDeMain = (noeud: Noeud): boolean =>
  estObjet(noeud) && noeud['schemaname'] === SCHEMA && 'relname' in noeud

const derniereCle = (chemin: Chemin): string | undefined =>
  chemin
    .filter(
      (etape): etape is string =>
        typeof etape === 'string' &&
        etape !== 'RangeVar' &&
        etape !== 'JoinExpr',
    )
    .at(-1)

const lectureDeTable = (chemin: Chemin): boolean =>
  LECTURES_DE_TABLE.has(derniereCle(chemin) ?? '')

const typeDeColonneOuConversion = (chemin: Chemin): boolean =>
  chemin.at(-1) === 'names' &&
  chemin.at(-2) === 'typeName' &&
  NOEUDS_QUI_TYPENT.has(String(chemin.at(RANG_DU_NOEUD_QUI_TYPE)))

const mentionInterdite = (noeud: Noeud, chemin: Chemin): boolean =>
  (estTableDeMain(noeud) && !lectureDeTable(chemin)) ||
  (estNomDansMain(noeud) && !typeDeColonneOuConversion(chemin))

const enfants = (
  noeud: Noeud,
): readonly (readonly [string | number, Noeud])[] => {
  if (Array.isArray(noeud)) {
    return noeud.map((enfant, rang) => [rang, enfant] as const)
  }
  return estObjet(noeud) ? Object.entries(noeud) : []
}

const contientUneMentionInterdite = (noeud: Noeud, chemin: Chemin): boolean =>
  mentionInterdite(noeud, chemin) ||
  enfants(noeud).some(([cle, enfant]) =>
    contientUneMentionInterdite(enfant, [...chemin, cle]),
  )

const textes = (noeud: Noeud): readonly string[] =>
  estObjet(noeud) && typeof noeud['sval'] === 'string'
    ? [noeud['sval']]
    : enfants(noeud).flatMap(([, enfant]) => textes(enfant))

const corpsProceduraux = (stmt: Record<string, Noeud>): readonly string[] =>
  ['DoStmt', 'CreateFunctionStmt'].flatMap((type) =>
    type in stmt ? textes(stmt[type]) : [],
  )

const visesLeSchemaMain = (stmt: Record<string, Noeud>): boolean =>
  Object.values(stmt).some(
    (corps) =>
      estObjet(corps) &&
      (corps['schemaname'] === SCHEMA ||
        (corps['objtype'] === 'OBJECT_SCHEMA' &&
          textes(corps).includes(SCHEMA)) ||
        ('options' in corps &&
          'action' in corps &&
          textes(corps['options']).includes(SCHEMA))),
  )

const ecritDansMain = (stmt: Record<string, Noeud>): boolean =>
  visesLeSchemaMain(stmt) ||
  corpsProceduraux(stmt).some((corps) => CODE_PROCEDURAL.test(corps)) ||
  contientUneMentionInterdite(stmt, [])

const PREAMBULE = /^(?:\s+|--[^\n]*(?:\n|$)|\/\*[\s\S]*?\*\/)*/

const debutDe = (sql: string, position: number): number =>
  position + (sql.slice(position).match(PREAMBULE)?.[0].length ?? 0)

const ligneDe = (sql: string, position: number): number =>
  sql.slice(0, debutDe(sql, position)).split('\n').length

const texteDe = (
  sql: string,
  { stmt_location = 0, stmt_len }: InstructionAnalysee,
): string =>
  sql
    .slice(
      debutDe(sql, stmt_location),
      stmt_len === undefined ? undefined : stmt_location + stmt_len,
    )
    .replace(/\s+/g, ' ')
    .trim()
    .replace(POINT_VIRGULE_FINAL, '')
    .slice(0, LONGUEUR_MAXIMALE_D_UN_EXTRAIT)

const instructionsDe = async (
  sql: string,
): Promise<readonly InstructionAnalysee[] | Error> => {
  try {
    return (await parse(sql)).stmts
  } catch (erreur) {
    return erreur instanceof Error ? erreur : new Error(String(erreur))
  }
}

export const ecrituresDansMain = async (
  sql: string,
): Promise<readonly EcritureDansMain[]> => {
  const instructions = await instructionsDe(sql)

  if (instructions instanceof Error) {
    return [
      {
        ligne: 1,
        instruction: `illisible par PostgreSQL : ${instructions.message}`,
      },
    ]
  }

  return instructions
    .filter(({ stmt }) => ecritDansMain(stmt))
    .map((instruction) => ({
      ligne: ligneDe(sql, instruction.stmt_location ?? 0),
      instruction: texteDe(sql, instruction),
    }))
}
