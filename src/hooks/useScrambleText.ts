import { useRef, useCallback } from 'react'

/**
 * scramble-ефект для тексту.
 * працює без React state та ре-рендерів — через requestAnimationFrame
 * і пряме оновлення textContent.
 */
export function useScrambleText () {
  const rafIdRef = useRef<number | null>(null)
  const isScrambling = useRef(false)

  // набір символів для рандомізації
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ!@#$%^&*()'

  const scramble = useCallback(
    (element: HTMLElement | null, originalText: string) => {
      if (!element || isScrambling.current) return

      isScrambling.current = true
      let iteration = 0
      const maxIterations = originalText.length
      let lastTime = performance.now()

      const animate = (currentTime: number) => {
        // обмежую частоту оновлень, щоб зменшити навантаження на layout
        if (currentTime - lastTime < 30) {
          rafIdRef.current = requestAnimationFrame(animate)
          return
        }

        lastTime = currentTime

        // пряме оновлення DOM без setState
        element.textContent = originalText
          .split('')
          .map((char, index) => {
            if (char === ' ') return ' '
            if (index < iteration) return originalText[index]
            return chars[Math.floor(Math.random() * chars.length)]
          })
          .join('')

        iteration += 1 / 3

        if (iteration >= maxIterations) {
          element.textContent = originalText
          isScrambling.current = false

          if (rafIdRef.current) {
            cancelAnimationFrame(rafIdRef.current)
            rafIdRef.current = null
          }
        } else {
          rafIdRef.current = requestAnimationFrame(animate)
        }
      }

      rafIdRef.current = requestAnimationFrame(animate)
    },
    [chars]
  )

  const reset = useCallback(
    (element: HTMLElement | null, originalText: string) => {
      if (!element) return

      // скасовую активну анімацію при mouseleave
      if (rafIdRef.current) {
        cancelAnimationFrame(rafIdRef.current)
        rafIdRef.current = null
      }

      isScrambling.current = false
      element.textContent = originalText
    },
    []
  )

  const cleanup = useCallback(() => {
    if (rafIdRef.current) {
      cancelAnimationFrame(rafIdRef.current)
      rafIdRef.current = null
    }
    isScrambling.current = false
  }, [])

  return { scramble, reset, cleanup }
}
