'use client'

import { Popover as RadixPopover } from 'radix-ui'
import { type ReactNode, useState } from 'react'

export const Popover = ({
  open,
  onOpenChange,
  onInteractOutside,
  onEscapeKeyDown,
  titre,
  trigger,
  children,
}: {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  onEscapeKeyDown?: (event: KeyboardEvent) => void
  onInteractOutside?: (
    event: CustomEvent<{
      originalEvent: FocusEvent
    }>,
  ) => void
  titre: string
  trigger: ReactNode
  children: ReactNode
}) => {
  const [internalOpen, setInternalOpen] = useState(open ?? false)
  const isControlled = open !== undefined

  const handleOpenChange = (nextOpen: boolean) => {
    if (!isControlled) {
      setInternalOpen(nextOpen)
    }
    onOpenChange?.(nextOpen)
  }

  const currentOpen = isControlled ? open : internalOpen

  return (
    <RadixPopover.Root open={currentOpen} onOpenChange={handleOpenChange}>
      <RadixPopover.Trigger asChild>{trigger}</RadixPopover.Trigger>
      <RadixPopover.Portal>
        <RadixPopover.Content
          aria-label={titre}
          aria-modal
          onEscapeKeyDown={onEscapeKeyDown}
          onInteractOutside={onInteractOutside}
          align="start"
          collisionPadding={{ top: 16, right: 16, bottom: 16, left: 0 }}
          style={{
            boxSizing: 'border-box',
            maxWidth: 'calc(100vw - 2rem)',
            maxHeight: 'var(--radix-popover-content-available-height)',
            overflow: 'auto',
            boxShadow: 'var(--overlap-shadow)',
          }}
          className="fr-index-2000 fr-background-default-light--alt-dark fr-rounded-md fr-mt-4v fr-p-8v fr-border-radius--8"
        >
          {children}
        </RadixPopover.Content>
      </RadixPopover.Portal>
    </RadixPopover.Root>
  )
}
