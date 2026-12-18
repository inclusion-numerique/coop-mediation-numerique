import { assainirLeTexteRiche } from '@/libraries/texte-riche'

const TexteRiche = ({
  html,
  className,
}: {
  readonly html: string
  readonly className?: string
}) => (
  <div
    className={className}
    dangerouslySetInnerHTML={{ __html: assainirLeTexteRiche(html) }}
  />
)

export default TexteRiche
