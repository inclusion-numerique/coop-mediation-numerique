export const etatPlusAncienQue = (etatDu: Date) => ({
  OR: [{ etatLuLe: null }, { etatLuLe: { lt: etatDu } }],
})
