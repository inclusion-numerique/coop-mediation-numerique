import type { Editor } from '@tiptap/react'
import {
  type RichTextLink,
  RichTextLinkModal,
} from '@/libraries/ui/form/rich-text/RichTextLinkModalForm'

export type EditLinkOptions = {
  url?: string | undefined
  onSubmit: (data: RichTextLink) => void
  onCancel?: (() => void) | undefined
}

export const linkCommandHandler =
  (editor: Editor, setEditLink: (options: EditLinkOptions) => void) => () => {
    const command = editor.chain().focus()
    const currentUrl = editor.getAttributes('link')['href'] as
      | string
      | undefined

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
          } else {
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
