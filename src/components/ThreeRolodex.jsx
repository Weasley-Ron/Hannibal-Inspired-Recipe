import { ContactShadows } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import BrassAxle from './BrassAxle.jsx'
import MetalStand from './MetalStand.jsx'
import RandomKnob from './RandomKnob.jsx'
import RolodexCard from './RolodexCard.jsx'

export const PHYSICAL_CARD_COUNT = 144

function wrapIndex(value, length) {
  return ((value % length) + length) % length
}

function shortestRelative(index, activeIndex, length) {
  let relative = index - activeIndex
  relative = ((relative + length / 2) % length + length) % length - length / 2
  return relative
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3)
}

function clamp01(value) {
  return Math.max(0, Math.min(1, value))
}

function CameraRig({ mode }) {
  const { camera } = useThree()
  const targetRef = useRef(new THREE.Vector3(0.65, -0.1, 0))

  const states = useMemo(
    () => ({
      establish: {
        position: new THREE.Vector3(1.48, 1.84, 7.55),
        target: new THREE.Vector3(0.4, -0.1, 0.16),
        fov: 43,
      },
      inspect: {
        position: new THREE.Vector3(0.58, 1.02, 6.14),
        target: new THREE.Vector3(0.5, 0.24, 0.7),
        fov: 42,
      },
      detail: {
        position: new THREE.Vector3(0.82, 0.98, 6.05),
        target: new THREE.Vector3(0.4, 0.24, 1.02),
        fov: 42,
      },
    }),
    [],
  )

  useFrame((_, delta) => {
    const state = states[mode] || states.establish
    camera.position.lerp(state.position, 1 - Math.exp(-3.3 * delta))
    targetRef.current.lerp(state.target, 1 - Math.exp(-3.5 * delta))
    camera.fov = THREE.MathUtils.damp(camera.fov, state.fov, 3.2, delta)
    camera.updateProjectionMatrix()
    camera.lookAt(targetRef.current)
  })

  return null
}

function BaseHardware() {
  const supportX = 1.72

  return (
    <group>
      <MetalStand x={-supportX} side="left" />
      <MetalStand x={supportX} side="right" />

      <mesh castShadow receiveShadow position={[0, -1.47, 0.55]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.075, 0.075, 3.82, 18]} />
        <meshStandardMaterial color="#060807" metalness={0.5} roughness={0.48} />
      </mesh>
      <mesh castShadow receiveShadow position={[0, -1.47, -0.55]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.052, 0.052, 3.55, 16]} />
        <meshStandardMaterial color="#050606" metalness={0.45} roughness={0.55} />
      </mesh>

      <BrassAxle length={3.56} />
      <mesh castShadow position={[-1.86, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.16, 0.16, 0.14, 28]} />
        <meshStandardMaterial color="#bc9146" metalness={0.86} roughness={0.25} />
      </mesh>
    </group>
  )
}

function CardWheel({ recipes, activeIndex, rotationPosition, mode, language, onInspect, onDetail }) {
  const wheelRef = useRef()
  const recipeAngle = (Math.PI * 2) / recipes.length
  const physicalAngle = (Math.PI * 2) / PHYSICAL_CARD_COUNT
  const stride = PHYSICAL_CARD_COUNT / recipes.length
  const visualPositionRef = useRef(rotationPosition)
  const animationRef = useRef({ from: rotationPosition, to: rotationPosition, elapsed: 1, duration: 0.66 })
  const [animatedPosition, setAnimatedPosition] = useState(rotationPosition)

  useEffect(() => {
    animationRef.current = {
      from: visualPositionRef.current,
      to: rotationPosition,
      elapsed: 0,
      duration: mode === 'inspect' ? 0.66 : 0.82,
    }
  }, [rotationPosition, mode])

  useFrame((_, delta) => {
    if (!wheelRef.current) return
    const animation = animationRef.current
    if (animation.elapsed < animation.duration) {
      animation.elapsed = Math.min(animation.duration, animation.elapsed + delta)
      const t = animation.elapsed / animation.duration
      const eased = easeOutCubic(t)
      const direction = Math.sign(animation.to - animation.from)
      const overshootWindow = t > 0.62 ? Math.sin(((t - 0.62) / 0.38) * Math.PI) : 0
      const overshoot = mode === 'inspect' ? direction * 0.085 * overshootWindow : 0
      visualPositionRef.current = THREE.MathUtils.lerp(animation.from, animation.to, eased) + overshoot
    } else {
      visualPositionRef.current = THREE.MathUtils.damp(visualPositionRef.current, rotationPosition, 10, delta)
    }

    wheelRef.current.rotation.x = -visualPositionRef.current * recipeAngle
    setAnimatedPosition((current) => {
      if (Math.abs(current - visualPositionRef.current) < 0.002) return current
      return visualPositionRef.current
    })
  })

  const activeSlotFloat = animatedPosition * stride
  const isSettled = Math.abs(animatedPosition - rotationPosition) < 0.035

  return (
    <group ref={wheelRef}>
      {Array.from({ length: PHYSICAL_CARD_COUNT }).map((_, index) => {
        const isFeatured = index % stride === 0
        const recipeIndex = Math.floor(index / stride) % recipes.length
        const relativeToActive = shortestRelative(index, activeSlotFloat, PHYSICAL_CARD_COUNT)
        const recipeDistance = Math.abs(relativeToActive / stride)
        const isActive = isFeatured && recipeDistance < 0.46 && isSettled
        const isNearFeature = isFeatured && recipeDistance <= 2.35
        const nearPhysicalGap = !isFeatured && Math.abs(relativeToActive) <= 4.2
        if (nearPhysicalGap) return null

        const activeWeight = isFeatured ? clamp01(1 - recipeDistance / 1.05) : 0
        const visualOpacity = isFeatured
          ? THREE.MathUtils.lerp(0.26, 1, clamp01(1 - recipeDistance / 2.45))
          : THREE.MathUtils.lerp(0.22, 0.72, clamp01(Math.abs(relativeToActive) / 18))
        const textOpacity = isFeatured ? clamp01(1 - recipeDistance / 1.25) : 0
        const brightness = isFeatured
          ? THREE.MathUtils.lerp(0.48, 1, clamp01(1 - recipeDistance / 1.6))
          : 0.55
        const cardScale = isFeatured ? THREE.MathUtils.lerp(0.94, 1, clamp01(1 - recipeDistance / 1.2)) : 1

        return (
          <RolodexCard
            key={index}
            index={index}
            angle={index * physicalAngle}
            recipe={recipes[recipeIndex]}
            isFeatured={isFeatured}
            isActive={isActive}
            isNearFeature={isNearFeature}
            relativeToActive={relativeToActive}
            recipeDistance={recipeDistance}
            activeWeight={activeWeight}
            visualOpacity={visualOpacity}
            textOpacity={textOpacity}
            brightness={brightness}
            cardScale={cardScale}
            mode={mode}
            language={language}
            onInspect={onInspect}
            onDetail={onDetail}
            rotationPosition={rotationPosition}
          />
        )
      })}
    </group>
  )
}

function DeskSurface() {
  return (
    <group>
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.58, 0]}>
        <planeGeometry args={[14, 10, 1, 1]} />
        <meshStandardMaterial color="#101513" roughness={0.94} metalness={0.05} />
      </mesh>
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.575, 0]}>
        <planeGeometry args={[7, 4.7, 1, 1]} />
        <meshBasicMaterial color="#25352f" transparent opacity={0.12} />
      </mesh>
      <ContactShadows position={[0, -1.54, 0]} opacity={0.52} scale={6.4} blur={2.3} far={3.2} color="#000000" />
    </group>
  )
}

function createSceneLabelTexture(label, language) {
  const canvas = document.createElement('canvas')
  canvas.width = 768
  canvas.height = 96
  const ctx = canvas.getContext('2d')
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  ctx.fillStyle = 'rgba(189, 163, 111, 0.82)'
  ctx.font = language === 'zh'
    ? '500 34px "Noto Serif SC", "Source Han Serif SC", "Songti SC", serif'
    : '600 26px "IBM Plex Mono", "Courier Prime", "Courier New", monospace'
  ctx.textBaseline = 'middle'
  ctx.fillText(language === 'zh' ? label : label.toUpperCase(), 18, 50)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.needsUpdate = true
  return texture
}

function SceneLabels({ mode, language, text }) {
  const labelTexture = useMemo(() => {
    if (typeof document === 'undefined') return null
    return createSceneLabelTexture(text.dragToInspectProp, language)
  }, [language, text])

  useEffect(() => () => labelTexture?.dispose(), [labelTexture])

  if (mode !== 'establish' || !labelTexture) return null
  return (
    <mesh position={[-1.72, -1.25, 1.08]} rotation={[-0.9, 0.08, 0.12]}>
      <planeGeometry args={[1.48, 0.18]} />
      <meshBasicMaterial map={labelTexture} transparent opacity={0.86} depthWrite={false} />
    </mesh>
  )
}

const FIXED_READING_YAW = THREE.MathUtils.degToRad(-12)
const FULL_PROP_START_YAW = THREE.MathUtils.degToRad(-4)

function InteractiveRolodexProp({
  mode,
  recipes,
  activeIndex,
  rotationPosition,
  randomSpinDegrees,
  isRandomizing,
  onInspect,
  onDetail,
  onRandom,
  language,
  text,
}) {
  const groupRef = useRef()
  const yawTarget = useRef(FULL_PROP_START_YAW)
  const yawVelocity = useRef(0)
  const drag = useRef({ active: false, moved: false, lastX: 0, lastTime: 0 })

  useFrame((_, delta) => {
    if (!groupRef.current) return
    const group = groupRef.current

    if (mode === 'establish') {
      if (!drag.current.active && Math.abs(yawVelocity.current) > 0.00002) {
        yawTarget.current += yawVelocity.current * delta * 60
        yawVelocity.current *= Math.pow(0.88, delta * 60)
      }
    } else {
      yawVelocity.current = 0
    }

    const targetYaw = mode === 'establish' ? yawTarget.current : nearestYawEquivalent(FIXED_READING_YAW, group.rotation.y)
    const targetPosition = mode === 'detail' ? new THREE.Vector3(0.16, -0.05, 0) : mode === 'inspect' ? new THREE.Vector3(0.72, -0.05, 0) : new THREE.Vector3(0.36, -0.05, 0)
    const targetScale = mode === 'detail' ? 0.88 : mode === 'inspect' ? 1.02 : 1.08

    group.rotation.y = THREE.MathUtils.damp(group.rotation.y, targetYaw, mode === 'establish' ? 8.2 : 3.8, delta)
    group.position.lerp(targetPosition, 1 - Math.exp(-3.4 * delta))
    group.scale.setScalar(THREE.MathUtils.damp(group.scale.x, targetScale, 4.5, delta))
  })

  const nearestYawEquivalent = (baseYaw, currentYaw) => {
    const turns = Math.round((currentYaw - baseYaw) / (Math.PI * 2))
    return baseYaw + turns * Math.PI * 2
  }

  const handlePointerDown = (event) => {
    if (mode !== 'establish') return
    event.stopPropagation()
    yawVelocity.current = 0
    drag.current = { active: true, moved: false, lastX: event.clientX, lastTime: event.timeStamp || performance.now() }
    event.target?.setPointerCapture?.(event.pointerId)
  }

  const handlePointerMove = (event) => {
    if (mode !== 'establish' || !drag.current.active) return
    event.stopPropagation()
    const now = event.timeStamp || performance.now()
    const dx = event.clientX - drag.current.lastX
    const dt = Math.max(12, now - drag.current.lastTime)
    const deltaYaw = dx * 0.0068
    if (Math.abs(dx) > 1.5) drag.current.moved = true
    yawTarget.current += deltaYaw
    yawVelocity.current = THREE.MathUtils.clamp((deltaYaw / dt) * 16.67, -0.11, 0.11)
    drag.current.lastX = event.clientX
    drag.current.lastTime = now
  }

  const handlePointerUp = (event) => {
    if (!drag.current.active) return
    event.stopPropagation()
    drag.current.active = false
    event.target?.releasePointerCapture?.(event.pointerId)
  }

  return (
    <group
      ref={groupRef}
      position={[0.36, -0.05, 0]}
      rotation={[0, FULL_PROP_START_YAW, 0]}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      <BaseHardware />
      <CardWheel recipes={recipes} activeIndex={activeIndex} rotationPosition={rotationPosition} mode={mode} language={language} onInspect={onInspect} onDetail={onDetail} />
      <RandomKnob spinDegrees={randomSpinDegrees} onRandom={onRandom} disabled={mode !== 'inspect' || isRandomizing} />
      <SceneLabels mode={mode} language={language} text={text} />
    </group>
  )
}

export default function ThreeRolodex({
  recipes,
  activeIndex,
  rotationPosition,
  mode,
  randomSpinDegrees,
  isRandomizing,
  onInspect,
  onDetail,
  onRandom,
  language,
  text,
}) {
  return (
    <>
      <color attach="background" args={["#0b100f"]} />
      <fog attach="fog" args={["#0b100f", 5.8, 9.8]} />
      <CameraRig mode={mode} />

      <ambientLight intensity={mode === 'establish' ? 0.31 : 0.24} />
      <directionalLight
        position={[-3.4, 4.4, 4.2]}
        intensity={mode === 'establish' ? 3.25 : 2.6}
        color="#ffd493"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-5}
        shadow-camera-right={5}
        shadow-camera-top={5}
        shadow-camera-bottom={-5}
      />
      <pointLight position={[3.6, 1.85, -2.25]} intensity={mode === 'establish' ? 2.8 : 2.3} color="#5aa198" />
      {mode === 'establish' && <directionalLight position={[4.4, 2.35, -3.15]} intensity={0.72} color="#86b8ad" />}
      <spotLight position={[0.4, 3.2, 2.4]} angle={0.34} penumbra={0.82} intensity={1.1} color="#f5dfb2" />

      <Suspense fallback={null}>
        <DeskSurface />
        <InteractiveRolodexProp
          mode={mode}
          language={language}
          text={text}
          recipes={recipes}
          activeIndex={activeIndex}
          rotationPosition={rotationPosition}
          randomSpinDegrees={randomSpinDegrees}
          isRandomizing={isRandomizing}
          onInspect={onInspect}
          onDetail={onDetail}
          onRandom={onRandom}
        />
      </Suspense>
    </>
  )
}
