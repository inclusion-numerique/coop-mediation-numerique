'use client'

import { HoverCard } from 'radix-ui'
import { type MouseEvent, type ReactNode, useId, useRef, useState } from 'react'

const FERMETURE_EN_MS = 150

const auClavier = ({ detail }: MouseEvent) => detail === 0

export const AideContextuelle = ({
  libelle,
  children,
}: {
  libelle: ReactNode
  children: ReactNode
}) => {
  const id = `aide-${useId()}`
  const bouton = useRef<HTMLButtonElement>(null)
  const [conteneur, setConteneur] = useState<HTMLDivElement | null>(null)
  const [ouverte, setOuverte] = useState(false)

  return (
    <HoverCard.Root
      open={ouverte}
      onOpenChange={setOuverte}
      openDelay={0}
      closeDelay={FERMETURE_EN_MS}
    >
      <HoverCard.Trigger asChild>
        <button
          ref={bouton}
          type="button"
          className="fr-btn--tooltip fr-btn"
          aria-describedby={id}
          onFocus={() => setOuverte(true)}
          onClick={(evenement) =>
            setOuverte(auClavier(evenement) ? !ouverte : true)
          }
        >
          Plus d’information&nbsp;: {libelle}
        </button>
      </HoverCard.Trigger>
      <div ref={setConteneur} id={id} role={ouverte ? 'tooltip' : undefined}>
        <HoverCard.Portal container={conteneur}>
          <HoverCard.Content
            side="top"
            sideOffset={4}
            collisionPadding={16}
            className="aide-contextuelle"
            onPointerDownOutside={(evenement) => {
              if (
                evenement.target instanceof Node &&
                bouton.current?.contains(evenement.target)
              ) {
                evenement.preventDefault()
              }
            }}
          >
            {children}
            <HoverCard.Arrow className="aide-contextuelle__fleche" />
          </HoverCard.Content>
        </HoverCard.Portal>
      </div>
    </HoverCard.Root>
  )
}
