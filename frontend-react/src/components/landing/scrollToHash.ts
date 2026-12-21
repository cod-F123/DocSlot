export function scrollToHash(to: string): void {
  const hashIndex = to.indexOf('#')

  if (hashIndex === -1 || typeof document === 'undefined') {
    return
  }

  const id = decodeURIComponent(to.slice(hashIndex + 1))
  const element = document.getElementById(id)

  if (element) {
    element.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}
