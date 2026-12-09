import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export function initMotion() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  const hero = document.querySelector('[data-hero]')
  if (hero) {
    gsap.from(hero, { opacity: 0, y: 40, duration: 1, ease: 'power3.out' })
  }

  document.querySelectorAll('[data-reveal]').forEach((el) => {
    gsap.from(el, {
      scrollTrigger: { trigger: el, start: 'top 85%' },
      opacity: 0,
      y: 30,
      duration: 0.8,
      ease: 'power2.out',
    })
  })

  document.querySelectorAll('[data-stagger]').forEach((group) => {
    const items = group.querySelectorAll('[data-stagger-item]')
    gsap.from(items, {
      scrollTrigger: { trigger: group, start: 'top 85%' },
      opacity: 0,
      y: 20,
      duration: 0.6,
      stagger: 0.1,
      ease: 'power2.out',
    })
  })
}