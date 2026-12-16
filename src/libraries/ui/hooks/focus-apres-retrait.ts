'use client'

const premiereCommande = (element: Element | null | undefined) =>
  element?.querySelector<HTMLElement>('a[href], button:not(:disabled)') ?? null

export const focusApresRetrait = (
  retire: Element,
  repli: HTMLElement | null,
): void => {
  const element = retire.closest('li')
  const cible =
    premiereCommande(element?.nextElementSibling) ??
    premiereCommande(element?.previousElementSibling) ??
    repli
  cible?.focus()
}
