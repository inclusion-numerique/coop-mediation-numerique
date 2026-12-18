import { createHash } from 'node:crypto'

const CODE_DE_LA_LETTRE_A = 97
const LETTRES_DE_L_ALPHABET = 26

const TIRET_INITIAL = /^-/
const TIRET_FINAL = /-$/

export const MAX_NAMESPACE_LENGTH = 14

export const BRANCH_SUFFIX_LENGTH = 6

const permanentBranches = new Set(['main', 'dev'])

const slugOf = (branch: string, length: number) =>
  branch
    .replaceAll(/[./@_]/g, '-')
    .replaceAll(/\d/g, '')
    .replaceAll(/--+/g, '-')
    .replace(TIRET_INITIAL, '')
    .slice(0, length)
    .replace(TIRET_FINAL, '')
    .toLowerCase()

export const branchSuffix = (branch: string) =>
  [
    ...createHash('sha256')
      .update(branch)
      .digest()
      .subarray(0, BRANCH_SUFFIX_LENGTH),
  ]
    .map((byte) =>
      String.fromCodePoint(
        CODE_DE_LA_LETTRE_A + (byte % LETTRES_DE_L_ALPHABET),
      ),
    )
    .join('')

export const computeBranchNamespace = (branch: string) =>
  permanentBranches.has(branch)
    ? branch
    : [
        slugOf(branch, MAX_NAMESPACE_LENGTH - BRANCH_SUFFIX_LENGTH - 1),
        branchSuffix(branch),
      ]
        .filter(Boolean)
        .join('-')
