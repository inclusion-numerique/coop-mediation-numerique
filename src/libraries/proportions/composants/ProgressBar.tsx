'use client'

import classNames from 'classnames'
import { motion } from 'motion/react'
import type { CSSProperties } from 'react'

const ProgressBar = ({
  progress = [],
  size = 'medium',
  colors = [],
  className,
  style,
}: {
  progress?: { percentage: number; label: string }[] | undefined
  size?: 'medium' | 'small' | 'large' | undefined
  colors?: string[] | undefined
  className?: string | undefined
  style?: CSSProperties | undefined
}) => (
  <span
    className={classNames(
      className,
      progress.length > 1 && 'fr-progress-stacked',
      size === 'small' && 'fr-progress--sm',
      size === 'large' && 'fr-progress--lg',
    )}
    style={style}
    aria-hidden
  >
    {progress.map(({ percentage, label }, index) => (
      <motion.span
        key={label}
        className={classNames(
          'fr-progress',
          size === 'small' && 'fr-progress--sm',
          size === 'large' && 'fr-progress--lg',
        )}
        animate={
          progress.length > 1
            ? { width: `${percentage ?? 0}%`, transition: { duration: 0.2 } }
            : {}
        }
      >
        <motion.span
          className="fr-progress__bar"
          style={{
            backgroundColor:
              colors.length > 0
                ? colors[index % colors.length]
                : 'var(--background-active-blue-france)',
          }}
          animate={
            progress.length === 1
              ? {
                  width: `${percentage ?? 0}%`,
                  transition: { duration: 0.2 },
                }
              : {}
          }
        />
      </motion.span>
    ))}
  </span>
)

export default ProgressBar
