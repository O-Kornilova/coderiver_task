import { Canvas } from '@react-three/fiber'
import { EffectComposer, Bloom } from '@react-three/postprocessing'
import { Navigation } from './Navigation'
import { HeroContent } from './HeroContent'
import { ParticleBackgroundV3 } from './ParticleBackgroundV3'

export function Hero () {
  return (
    <section className='relative w-full h-screen overflow-hidden bg-black'>
      <div className='absolute inset-0 bg-black' />
      <div
        className='absolute inset-0 opacity-10'
        style={{
          background:
            'radial-gradient(ellipse 70% 40% at 50% 0%, rgba(157, 80, 254, 0.3), transparent 60%)'
        }}
      />
      <Navigation />
      <HeroContent />
      <div
        className='absolute inset-0 pointer-events-none'
        style={{ zIndex: 1 }}
      >
        <div className='absolute inset-0' style={{ paddingTop: '80px' }}>
          <Canvas
            camera={{ position: [0, 0, 5], fov: 75 }}
            style={{ width: '100%', height: '100%' }}
          >
            <ParticleBackgroundV3 />

            <EffectComposer>
              <Bloom
                intensity={1.5}
                luminanceThreshold={0.15}
                luminanceSmoothing={0.7}
                mipmapBlur
                radius={0.9}
              />
            </EffectComposer>
          </Canvas>
        </div>
      </div>
    </section>
  )
}
