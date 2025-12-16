import { useRef, useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export function HeroContent () {
  const containerRef = useRef<HTMLDivElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const scrollIndicatorRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    /**
     * GSAP context використовується для ізоляції анімацій
     * та коректного cleanup при unmount компонента
     */
    const ctx = gsap.context(() => {
      /**
       * will-change задається через GSAP, щоб уникнути
       * постійного GPU-навантаження поза анімаціями
       */
      gsap.set([titleRef.current, buttonRef.current], {
        willChange: 'clip-path, opacity'
      })

      // Початкова анімація появи контенту
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })

      tl.fromTo(
        titleRef.current,
        { opacity: 0, y: 100 },
        { opacity: 1, y: 0, duration: 1.2, delay: 0.3 }
      )
        .fromTo(
          buttonRef.current,
          { opacity: 0, y: 30 },
          { opacity: 1, y: 0, duration: 0.8 },
          '-=0.4'
        )
        .fromTo(
          scrollIndicatorRef.current,
          { opacity: 0 },
          { opacity: 1, duration: 0.6 },
          '-=0.3'
        )

      /**
       * Обрізання елементів знизу при скролі
       * Реалізовано через clip-path + ScrollTrigger
       */
      gsap.to(titleRef.current, {
        clipPath: 'inset(0% 0% 100% 0%)',
        ease: 'none',
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top top',
          end: '+=400',
          scrub: 1
        }
      })

      gsap.to(buttonRef.current, {
        clipPath: 'inset(0% 0% 100% 0%)',
        ease: 'none',
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top top',
          end: '+=500',
          scrub: 1
        }
      })

      // Індикатор скролу зникає швидше за основний контент
      gsap.to(scrollIndicatorRef.current, {
        opacity: 0,
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top top',
          end: '+=200',
          scrub: 1
        }
      })
    }, containerRef)

    return () => ctx.revert()
  }, [])

  return (
    <div
      ref={containerRef}
      className='absolute inset-0 flex flex-col items-center justify-end pb-32 px-4'
      style={{ zIndex: 10 }}
    >
      <button
        ref={buttonRef}
        className='mt-12 px-8 py-4 bg-white/10 backdrop-blur-md border border-white/30 
                   text-white rounded-full hover:bg-white/20 hover:border-white/50 
                   font-light tracking-wide cursor-pointer shadow-2xl
                   transition-colors duration-300'
        style={{ clipPath: 'inset(0% 0% 0% 0%)' }}
      >
        START TODAY!
      </button>

      <h1
        ref={titleRef}
        className='text-white text-5xl md:text-7xl lg:text-8xl font-light text-center leading-tight max-w-5xl'
        style={{
          textShadow: '0 2px 20px rgba(0,0,0,0.8)',
          clipPath: 'inset(0% 0% 0% 0%)'
        }}
      >
        Building the future of
        <br />
        <span className='font-normal'>medicine with AI</span>
      </h1>

      <div
        ref={scrollIndicatorRef}
        className='absolute bottom-12 left-1/2 -translate-x-1/2'
      >
        <div className='w-6 h-10 border-2 border-white/40 rounded-full flex items-start justify-center p-2'>
          <div className='w-1 h-2 bg-white/80 rounded-full animate-bounce' />
        </div>
      </div>
    </div>
  )
}
