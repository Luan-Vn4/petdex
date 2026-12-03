import { useEffect } from 'react'

const PHONE_HEIGHT = 844
/** Respiro de #root acima e abaixo do aparelho (padding em layout.css). */
const ROOT_PADDING = 24
const MIN_SCALE = 0.55
const DESKTOP = '(min-width: 520px)'

/**
 * No desktop o app é um "aparelho" de 390x844 (layout.css). Aqui calculamos quanto
 * reduzi-lo para caber na altura da janela (--phone-scale) e a distância entre a
 * base do aparelho e a base da janela (--phone-bottom-gap), usada para a janela
 * "Para salvar, crie uma conta" abrir dentro do aparelho.
 */
export function usePhoneFrame() {
  useEffect(() => {
    // Sem matchMedia (ex.: testes em jsdom) não há moldura a calcular.
    if (typeof window.matchMedia !== 'function') return
    const root = document.documentElement
    const desktop = window.matchMedia(DESKTOP)

    const update = () => {
      if (!desktop.matches) {
        root.style.removeProperty('--phone-scale')
        root.style.removeProperty('--phone-bottom-gap')
        return
      }
      const picker = document.querySelector<HTMLElement>('.mock-picker')
      const above = picker ? picker.offsetHeight + 12 : 0
      const room = window.innerHeight - 2 * ROOT_PADDING - above
      const scale = Math.min(1, Math.max(MIN_SCALE, room / PHONE_HEIGHT))
      const gap = Math.max(ROOT_PADDING, (window.innerHeight - above - PHONE_HEIGHT * scale) / 2)

      root.style.setProperty('--phone-scale', String(scale))
      // A janela também é reduzida pelo zoom, então a distância vai dividida pela escala.
      root.style.setProperty('--phone-bottom-gap', `${gap / scale}px`)
    }

    update()
    window.addEventListener('resize', update)
    desktop.addEventListener('change', update)
    return () => {
      window.removeEventListener('resize', update)
      desktop.removeEventListener('change', update)
    }
  }, [])
}
