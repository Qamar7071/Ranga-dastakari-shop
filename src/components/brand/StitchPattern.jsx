import { useId } from 'react'

/**
 * Rows of crochet chain stitches (little tilted loops), drawn as an SVG pattern.
 * Decorative only: fills its parent, so give the parent `relative` and a size.
 */
export function StitchPattern({ className = 'text-ivory/10' }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} aria-hidden>
      <defs>
        <pattern id={`stitch-${id}`} width="28" height="30" patternUnits="userSpaceOnUse">
          {/* one chain: two loops leaning against each other, the next row shifted by half */}
          <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
            <ellipse cx="7" cy="8" rx="3.2" ry="6" transform="rotate(-28 7 8)" />
            <ellipse cx="13" cy="8" rx="3.2" ry="6" transform="rotate(28 13 8)" />
            <ellipse cx="21" cy="23" rx="3.2" ry="6" transform="rotate(-28 21 23)" />
            <ellipse cx="27" cy="23" rx="3.2" ry="6" transform="rotate(28 27 23)" />
            <ellipse cx="-1" cy="23" rx="3.2" ry="6" transform="rotate(28 -1 23)" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#stitch-${id})`} />
    </svg>
  )
}
