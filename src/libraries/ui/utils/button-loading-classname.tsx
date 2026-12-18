/**
 * Classe du bouton selon son état de chargement. La `className` est optionnelle :
 * l'interpoler directement collait un « undefined » littéral dans la liste de
 * classes pour tous les appels à un seul argument.
 */
const classeSansChargement = (className: string | undefined) =>
  className === undefined ? {} : { className }

export const buttonLoadingClassname = (
  isLoading: boolean,
  className?: string | undefined,
) =>
  isLoading
    ? { className: [className, 'fr-btn--loading'].filter(Boolean).join(' ') }
    : classeSansChargement(className)
