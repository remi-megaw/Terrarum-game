import { useMedia } from './useMedia.ts'

export function usePrefersReducedMotion() {
  return useMedia('(prefers-reduced-motion: reduce)')
}
