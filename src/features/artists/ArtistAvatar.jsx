import { initials } from '../../utils/format'

/** A shop's photo, or its initials on a cream circle when there is no photo. */
export function ArtistAvatar({ artist, name, className = 'size-12 text-base' }) {
  const label = artist?.displayName || name || ''
  if (artist?.avatar?.url) return <img src={artist.avatar.url} alt="" className={`shrink-0 rounded-full object-cover ${className}`} />
  return (
    <span aria-hidden className={`flex shrink-0 items-center justify-center rounded-full bg-cream font-semibold text-terracotta-deep ${className}`}>
      {initials(label) || '?'}
    </span>
  )
}
