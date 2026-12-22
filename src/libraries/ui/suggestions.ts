export type Demande = { readonly saisie: string }

export type EtatDesSuggestions<TItem, TPayload> = {
  readonly demande: Demande | null
  readonly items: TItem[]
  readonly payload: TPayload
}

export const saisieEnCours =
  <TItem, TPayload>(demande: Demande, payload: Partial<TPayload> = {}) =>
  (
    etat: EtatDesSuggestions<TItem, TPayload>,
  ): EtatDesSuggestions<TItem, TPayload> => ({
    ...etat,
    demande,
    payload: { ...etat.payload, ...payload },
  })

export const reponseRecue =
  <TItem, TPayload>(
    demande: Demande,
    reponse: { readonly items: TItem[]; readonly payload: TPayload },
  ) =>
  (
    etat: EtatDesSuggestions<TItem, TPayload>,
  ): EtatDesSuggestions<TItem, TPayload> =>
    etat.demande === demande
      ? { ...etat, items: reponse.items, payload: reponse.payload }
      : etat
