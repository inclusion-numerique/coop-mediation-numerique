import { TexteRiche } from '@/libraries/texte-riche/composants'

export const NotesDuDetail = ({
  notes,
  className,
}: {
  notes: { readonly titre: string; readonly html: string } | null
  className: string
}) =>
  notes === null ? null : (
    <>
      <hr className="fr-separator-6v" />
      <p className="fr-text-mention--grey fr-text--xs fr-mb-4v fr-text--bold fr-text--uppercase">
        <span className="fr-icon-file-text-line fr-icon--sm fr-mr-1w" />
        {notes.titre}
      </p>
      <TexteRiche className={className} html={notes.html} />
    </>
  )
