import type { Editor } from '@tiptap/react'
import type { RichTextLink } from '@/libraries/ui/form/rich-text/RichTextLinkModalForm'
import { RichTextLinkModal } from '@/libraries/ui/form/rich-text/rich-text-link-modal'

export type EditLinkOptions = {
  url?: string | undefined
  onSubmit: (data: RichTextLink) => void
  onCancel?: (() => void) | undefined
}

export const linkCommandHandler =
  (editor: Editor, setEditLink: (options: EditLinkOptions) => void) => () => {
    const command = editor.chain().focus()
    const href: unknown = editor.getAttributes('link')['href']
    const currentUrl = typeof href === 'string' ? href : undefined

    const removeLink = () => command.unsetLink()
    const setLinkUrl = (url: string) =>
      command.extendMarkRange('link').setLink({
        href: url,
      })

    if (currentUrl) {
      setEditLink({
        url: currentUrl,
        onSubmit: (data) => {
          RichTextLinkModal.close()

          if (data.url) {
            setLinkUrl(data.url)
          }
          if (!data.url) {
            removeLink()
          }

          command.run()
        },
        onCancel: () => {
          removeLink()
          command.run()
        },
      })
      RichTextLinkModal.open()

      return
    }

    setEditLink({
      url: undefined,
      onSubmit: (data) => {
        RichTextLinkModal.close()

        if (data.url) {
          setLinkUrl(data.url)
        }
        command.run()
      },
    })
    RichTextLinkModal.open()
  }

export const isSelectionOkForLink = (editor: Editor): boolean =>
  !editor.view.state.selection.empty
