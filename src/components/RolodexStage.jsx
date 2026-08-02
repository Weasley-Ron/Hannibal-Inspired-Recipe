import { Canvas } from '@react-three/fiber'
import { useRef } from 'react'
import ThreeRolodex, { PHYSICAL_CARD_COUNT } from './ThreeRolodex.jsx'

const TURN_DURATION = 680
const RANDOM_DURATION = 1560
const TOUCH_THRESHOLD = 46


export default function RolodexStage({
  recipes,
  activeIndex,
  rotationPosition,
  setRotationPosition,
  mode,
  language,
  text,
  isRandomizing,
  randomSpinDegrees,
  onInspect,
  onDetail,
  onRandom,
}) {
  const wheelIntent = useRef(0)
  const turnLocked = useRef(false)
  const touchStart = useRef(null)

  const isInspectMode = mode === 'inspect'
  const isDetailMode = mode === 'detail'

  const unlockTurn = (duration = TURN_DURATION) => {
    window.setTimeout(() => {
      turnLocked.current = false
    }, duration)
  }

  const turn = (direction) => {
    if (!isInspectMode || turnLocked.current || isRandomizing) return
    turnLocked.current = true
    setRotationPosition((current) => current + direction)
    unlockTurn()
  }

  const handleWheel = (event) => {
    if (!isInspectMode) {
      if (mode === 'establish') event.preventDefault()
      return
    }
    event.preventDefault()
    if (turnLocked.current || isRandomizing) return
    wheelIntent.current += event.deltaY

    if (Math.abs(wheelIntent.current) >= 26) {
      turn(wheelIntent.current > 0 ? 1 : -1)
      wheelIntent.current = 0
    }
  }

  const handleTouchStart = (event) => {
    if (!isInspectMode) return
    touchStart.current = event.touches[0].clientY
  }

  const handleTouchMove = (event) => {
    if (!isInspectMode || touchStart.current === null || turnLocked.current || isRandomizing) return
    const currentY = event.touches[0].clientY
    const delta = touchStart.current - currentY
    if (Math.abs(delta) > TOUCH_THRESHOLD) {
      turn(delta > 0 ? 1 : -1)
      touchStart.current = currentY
    }
  }

  const handleTouchEnd = () => {
    touchStart.current = null
  }

  const handleRandom = () => {
    if (!isInspectMode || isRandomizing) return
    turnLocked.current = true
    onRandom?.(PHYSICAL_CARD_COUNT)
    unlockTurn(RANDOM_DURATION + 120)
  }

  return (
    <section
      className={`rolodex-stage is-${mode} ${isRandomizing ? 'is-randomizing' : ''}`}
      aria-label="React Three Fiber vintage Rolodex recipe archive"
      onWheel={handleWheel}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <div className="mode-hint" aria-hidden={isDetailMode}>
        <span>{mode === 'establish' ? text.fullProp : text.inspect}</span>
        <b>{mode === 'establish' ? text.dragToInspectProp : text.scrollOneRecipeCard}</b>
        <em>{mode === 'establish' ? text.clickInspectArchive : text.randomKnob}</em>
      </div>

      <Canvas
        className="three-rolodex-canvas"
        shadows
        dpr={[1, 1.75]}
        camera={{ position: [4.55, 2.15, 4.95], fov: 35, near: 0.1, far: 100 }}
        gl={{ antialias: true, alpha: false }}
      >
        <ThreeRolodex
          recipes={recipes}
          activeIndex={activeIndex}
          rotationPosition={rotationPosition}
          mode={mode}
          language={language}
          text={text}
          randomSpinDegrees={randomSpinDegrees}
          isRandomizing={isRandomizing}
          onInspect={onInspect}
          onDetail={onDetail}
          onRandom={handleRandom}
        />
      </Canvas>
    </section>
  )
}
