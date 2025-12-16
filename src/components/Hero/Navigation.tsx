import { useRef, useEffect } from 'react'
import { useScrambleText } from '../../hooks/useScrambleText'

interface NavItemProps {
  text: string
}

function NavItem ({ text }: NavItemProps) {
  const textRef = useRef<HTMLSpanElement>(null)
  const { scramble, reset, cleanup } = useScrambleText()

  const handleMouseEnter = () => {
    scramble(textRef.current, text)
  }

  const handleMouseLeave = () => {
    reset(textRef.current, text)
  }

  /**
   * анімація гарантовано зупиняється
   */
  useEffect(() => cleanup, [cleanup])

  return (
    <a
      href={`#${text.toLowerCase()}`}
      className='text-white/60 hover:text-white transition-colors duration-300 text-sm font-light tracking-wide'
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <span ref={textRef}>{text}</span>
    </a>
  )
}

export function Navigation () {
  const navItems = [
    'Solutions',
    'Technology',
    'About',
    'Careers',
    'Resources',
    'Contact'
  ]

  return (
    <nav className='fixed top-0 left-0 right-0 z-50 px-8 py-6 pointer-events-none'>
      <div className='max-w-[1440px] mx-auto flex items-center justify-between pointer-events-auto'>
        <div className='flex items-center gap-2'>
          <div className='flex flex-col gap-[2px]'>
            <div className='w-5 h-[2px] bg-white' />
            <div className='w-5 h-[2px] bg-white' />
            <div className='w-5 h-[2px] bg-white' />
          </div>
          <span className='text-white text-xl font-light tracking-wider'>
            UNLEARN
          </span>
        </div>

        <div className='hidden md:flex items-center gap-10'>
          {navItems.map(item => (
            <NavItem key={item} text={item} />
          ))}
        </div>

        <button className='md:hidden text-white' aria-label='Open menu'>
          <svg
            width='24'
            height='24'
            fill='none'
            stroke='currentColor'
            strokeWidth='2'
          >
            <path d='M4 6h16M4 12h16M4 18h16' />
          </svg>
        </button>
      </div>
    </nav>
  )
}
