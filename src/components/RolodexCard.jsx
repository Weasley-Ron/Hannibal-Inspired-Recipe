import { useFrame } from '@react-three/fiber'
import { memo, useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { localized } from '../i18n.js'

const CARD_WIDTH = 2.22
const CARD_HEIGHT = 1.34
const CARD_THICKNESS = 0.018
const PIVOT_RADIUS = 0.34
const HARDWARE_BAND_TOP = -0.39
const AXIS_HOLE_Y = -0.53
const FRONT_Z = CARD_THICKNESS / 2 + 0.008

const FONT_STACKS = {
  en: '"IBM Plex Mono", "Courier Prime", "Courier New", monospace',
  zh: '"Noto Serif SC", "Source Han Serif SC", "Songti SC", serif',
}

function seededNoise(seed) {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453
  return x - Math.floor(x)
}

function Corner({ x, y, flipX = 1, flipY = 1, opacity = 1 }) {
  return (
    <group position={[x, y, FRONT_Z + 0.004]}>
      <mesh position={[0.035 * flipX, 0, 0]}>
        <boxGeometry args={[0.11, 0.035, 0.012]} />
        <meshStandardMaterial color="#070808" roughness={0.68} metalness={0.1} transparent opacity={opacity} />
      </mesh>
      <mesh position={[0, 0.035 * flipY, 0]}>
        <boxGeometry args={[0.035, 0.11, 0.012]} />
        <meshStandardMaterial color="#070808" roughness={0.68} metalness={0.1} transparent opacity={opacity} />
      </mesh>
    </group>
  )
}

function AxisHole({ x, opacity = 1 }) {
  const holeOpacity = Math.min(opacity * 0.72, 0.72)
  return (
    <group position={[x, AXIS_HOLE_Y, FRONT_Z + 0.008]}>
      <mesh scale={[1.48, 0.88, 1]}>
        <torusGeometry args={[0.034, 0.0075, 8, 20]} />
        <meshStandardMaterial color="#1b130b" roughness={0.86} metalness={0.03} transparent opacity={holeOpacity} />
      </mesh>
      <mesh scale={[1.48, 0.88, 1]} position={[0, 0, 0.001]}>
        <circleGeometry args={[0.025, 18]} />
        <meshStandardMaterial color="#090705" roughness={0.92} transparent opacity={holeOpacity * 0.78} />
      </mesh>
      <mesh scale={[1.64, 0.98, 1]} position={[0, -0.002, -0.002]}>
        <torusGeometry args={[0.039, 0.0035, 8, 20]} />
        <meshBasicMaterial color="#efd99d" transparent opacity={holeOpacity * 0.18} />
      </mesh>
    </group>
  )
}

function fitFont(ctx, text, maxWidth, startPx, minPx) {
  let px = startPx
  while (px > minPx) {
    ctx.font = ctx.font.replace(/\d+(\.\d+)?px/, `${px}px`)
    if (ctx.measureText(text).width <= maxWidth) return px
    px -= 2
  }
  return minPx
}

function tokenizeForWrap(text, language) {
  if (language === 'zh' && !/\s/.test(text)) return [...text]
  return text.split(/\s+/)
}

function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight, maxLines, language) {
  const tokens = tokenizeForWrap(text, language)
  let line = ''
  let lines = []

  tokens.forEach((token) => {
    const spacer = language === 'zh' && !/\s/.test(text) ? '' : ' '
    const test = line ? `${line}${spacer}${token}` : token
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line)
      line = token
    } else {
      line = test
    }
  })
  if (line) lines.push(line)
  lines = lines.slice(0, maxLines)
  if (lines.length === maxLines && tokens.length > 0) {
    const last = lines[lines.length - 1]
    let clipped = last
    while (ctx.measureText(`${clipped}…`).width > maxWidth && clipped.length > 1) clipped = clipped.slice(0, -1)
    lines[lines.length - 1] = `${clipped}…`
  }

  lines.forEach((lineText, index) => ctx.fillText(lineText, x, y + index * lineHeight))
}

function createCardTextTexture(recipe, language, subdued = false) {
  const canvas = document.createElement('canvas')
  canvas.width = 1200
  canvas.height = 720
  const ctx = canvas.getContext('2d')
  ctx.clearRect(0, 0, canvas.width, canvas.height)

  const fontStack = FONT_STACKS[language] || FONT_STACKS.en
  const color = subdued ? 'rgba(77, 62, 37, 0.58)' : 'rgba(42, 33, 21, 0.94)'
  const secondary = subdued ? 'rgba(74, 59, 34, 0.34)' : 'rgba(65, 52, 31, 0.66)'
  const title = localized(recipe.title, language)
  const category = localized(recipe.category, language)
  const description = localized(recipe.shortDescription, language)
  const meta = `${localized(recipe.time, language)}  ·  ${localized(recipe.difficulty, language)}  ·  ${localized(recipe.mainIngredient, language)}`

  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = color
  ctx.font = language === 'zh' ? `600 36px ${fontStack}` : `700 34px ${fontStack}`
  ctx.fillText(`${recipe.archiveCode} / ${category}`, 100, 130)

  ctx.fillStyle = color
  const displayTitle = language === 'zh' ? title : title.toUpperCase()
  const titleStart = language === 'zh' ? 55 : 62
  ctx.font = language === 'zh' ? `600 ${titleStart}px ${fontStack}` : `500 ${titleStart}px ${fontStack}`
  const finalTitlePx = fitFont(ctx, displayTitle, 940, titleStart, language === 'zh' ? 46 : 44)
  ctx.font = language === 'zh' ? `600 ${finalTitlePx}px ${fontStack}` : `500 ${finalTitlePx}px ${fontStack}`
  ctx.fillText(displayTitle, 100, 235)

  ctx.fillStyle = secondary
  ctx.font = language === 'zh' ? `400 30px ${fontStack}` : `400 24px ${fontStack}`
  drawWrappedText(ctx, description, 104, 332, 780, language === 'zh' ? 42 : 34, 2, language)

  ctx.fillStyle = color
  ctx.font = language === 'zh' ? `600 27px ${fontStack}` : `700 25px ${fontStack}`
  drawWrappedText(ctx, meta, 104, 462, 820, language === 'zh' ? 36 : 32, 2, language)

  // Light archive rules / scuffs. Kept above the blank hardware band.
  ctx.strokeStyle = 'rgba(72, 55, 28, 0.12)'
  ctx.lineWidth = 2
  ;[
    [740, 120, 120],
    [720, 212, 210],
    [700, 320, 260],
    [845, 434, 160],
  ].forEach(([x, y, w]) => {
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x + w, y + seededNoise(x + y) * 6)
    ctx.stroke()
  })

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  texture.needsUpdate = true
  return texture
}

function createTabTextTexture(recipe, language) {
  const canvas = document.createElement('canvas')
  canvas.width = 320
  canvas.height = 120
  const ctx = canvas.getContext('2d')
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  const fontStack = FONT_STACKS[language] || FONT_STACKS.en
  const tab = localized(recipe.tab, language)
  ctx.fillStyle = '#3b2d18'
  ctx.textBaseline = 'middle'
  ctx.font = language === 'zh' ? `700 44px ${fontStack}` : `700 34px ${fontStack}`
  ctx.fillText(language === 'zh' ? tab : tab.toUpperCase(), 36, 62)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.needsUpdate = true
  return texture
}

function CardText({ recipe, language, subdued = false, opacity = 1 }) {
  const texture = useMemo(() => {
    if (typeof document === 'undefined') return null
    return createCardTextTexture(recipe, language, subdued)
  }, [recipe, language, subdued])

  useEffect(() => () => texture?.dispose(), [texture])

  if (!texture) return null
  return (
    <mesh position={[0, 0.035, FRONT_Z + 0.016]}>
      <planeGeometry args={[2.04, 1.02]} />
      <meshBasicMaterial map={texture} transparent opacity={opacity} depthWrite={false} />
    </mesh>
  )
}

function LabelTab({ recipe, language, lightness = 0.7, opacity = 1 }) {
  const texture = useMemo(() => {
    if (typeof document === 'undefined') return null
    return createTabTextTexture(recipe, language)
  }, [recipe, language])

  useEffect(() => () => texture?.dispose(), [texture])

  return (
    <group position={[0.66, CARD_HEIGHT / 2 + 0.045, FRONT_Z - 0.002]}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.42, 0.16, 0.026]} />
        <meshStandardMaterial color={`hsl(42, 42%, ${lightness * 100}%)`} roughness={0.74} transparent opacity={opacity} />
      </mesh>
      {texture && (
        <mesh position={[0, 0.001, 0.019]}>
          <planeGeometry args={[0.34, 0.12]} />
          <meshBasicMaterial map={texture} transparent opacity={opacity} depthWrite={false} />
        </mesh>
      )}
    </group>
  )
}

function CardGrain({ seed, opacity = 1 }) {
  const lines = useMemo(() => {
    return Array.from({ length: 10 }, (_, index) => ({
      x: -0.86 + seededNoise(seed + index * 3) * 1.72,
      y: -0.48 + seededNoise(seed + index * 7) * 0.96,
      w: 0.1 + seededNoise(seed + index * 13) * 0.36,
      opacity: 0.05 + seededNoise(seed + index * 17) * 0.07,
    }))
  }, [seed])

  return (
    <group position={[0, 0, FRONT_Z + 0.01]}>
      {lines.map((line, index) => (
        <mesh key={index} position={[line.x, line.y, 0]}>
          <boxGeometry args={[line.w, 0.004, 0.002]} />
          <meshBasicMaterial color="#4e3a20" transparent opacity={line.opacity * opacity} />
        </mesh>
      ))}
    </group>
  )
}

function HardwareBand({ opacity = 1 }) {
  return (
    <group position={[0, 0, FRONT_Z + 0.009]}>
      <mesh position={[0, HARDWARE_BAND_TOP, 0]}>
        <boxGeometry args={[1.9, 0.006, 0.002]} />
        <meshBasicMaterial color="#5d4827" transparent opacity={0.12 * opacity} />
      </mesh>
      <mesh position={[-0.54, -0.61, 0]}>
        <boxGeometry args={[0.34, 0.004, 0.002]} />
        <meshBasicMaterial color="#4f3c20" transparent opacity={0.09 * opacity} />
      </mesh>
      <mesh position={[0.54, -0.61, 0]}>
        <boxGeometry args={[0.34, 0.004, 0.002]} />
        <meshBasicMaterial color="#4f3c20" transparent opacity={0.09 * opacity} />
      </mesh>
    </group>
  )
}

function RolodexCard({
  index,
  angle,
  recipe,
  isFeatured,
  isActive,
  isNearFeature,
  relativeToActive,
  recipeDistance = 99,
  activeWeight = 0,
  visualOpacity = 1,
  textOpacity = 1,
  brightness = 1,
  cardScale = 1,
  mode,
  language = 'en',
  onInspect,
  onDetail,
  rotationPosition,
}) {
  const pullRef = useRef()
  const lastRotation = useRef(rotationPosition)
  const bump = useRef(0)

  const paperColor = useMemo(() => {
    const hue = 39 + seededNoise(index + 4) * 9
    const saturation = 32 + seededNoise(index + 9) * 14
    const lightness = 58 + seededNoise(index + 14) * 18
    return `hsl(${hue}, ${saturation}%, ${lightness}%)`
  }, [index])

  useFrame((_, delta) => {
    if (!pullRef.current) return
    if (isActive && lastRotation.current !== rotationPosition) {
      bump.current = 0.105
      lastRotation.current = rotationPosition
    }
    bump.current = THREE.MathUtils.damp(bump.current, 0, 8, delta)
    const activePull = mode === 'detail' ? 1.78 : mode === 'inspect' ? 1.3 : 0.32
    const targetZ = activePull * activeWeight + (isActive ? bump.current : 0)
    pullRef.current.position.z = THREE.MathUtils.damp(pullRef.current.position.z, targetZ, 9, delta)
    const targetScale = isActive && mode === 'detail' ? 0.9 : cardScale
    pullRef.current.scale.setScalar(THREE.MathUtils.damp(pullRef.current.scale.x, targetScale, 7, delta))
  })

  const shouldShowFace = isFeatured && isNearFeature
  const subduedText = activeWeight < 0.82
  const dimmed = mode === 'detail' && !isActive
  const cardColor = dimmed ? '#8a7955' : paperColor
  const faceOpacity = Math.max(0, Math.min(1, visualOpacity))
  const textFaceOpacity = Math.max(0, Math.min(1, textOpacity))
  const cardBrightness = Math.max(0.42, brightness)

  return (
    <group rotation={[angle, 0, 0]}>
      <group
        ref={pullRef}
        position={[0, PIVOT_RADIUS, 0]}
        onClick={(event) => {
          if (!isActive) return
          event.stopPropagation()
          if (mode === 'establish') onInspect?.()
          if (mode === 'inspect') onDetail?.()
        }}
      >
        <mesh castShadow receiveShadow>
          <boxGeometry args={[CARD_WIDTH, CARD_HEIGHT, CARD_THICKNESS]} />
          <meshStandardMaterial color={cardColor} roughness={0.88} metalness={0.02} transparent opacity={faceOpacity} />
        </mesh>

        {shouldShowFace && (
          <>
            <LabelTab recipe={recipe} language={language} lightness={(dimmed ? 0.48 : 0.68) * cardBrightness} opacity={Math.max(0.28, faceOpacity)} />
            <Corner x={-CARD_WIDTH / 2 + 0.12} y={CARD_HEIGHT / 2 - 0.1} flipX={1} flipY={-1} opacity={faceOpacity} />
            <Corner x={CARD_WIDTH / 2 - 0.12} y={CARD_HEIGHT / 2 - 0.1} flipX={-1} flipY={-1} opacity={faceOpacity} />
            <Corner x={-CARD_WIDTH / 2 + 0.12} y={-CARD_HEIGHT / 2 + 0.1} flipX={1} flipY={1} opacity={faceOpacity} />
            <Corner x={CARD_WIDTH / 2 - 0.12} y={-CARD_HEIGHT / 2 + 0.1} flipX={-1} flipY={1} opacity={faceOpacity} />
            <HardwareBand opacity={faceOpacity} />
            <AxisHole x={-0.18} opacity={faceOpacity} />
            <AxisHole x={0.18} opacity={faceOpacity} />
            <CardGrain seed={index} opacity={faceOpacity} />
            {isFeatured && <CardText recipe={recipe} language={language} subdued={subduedText} opacity={textFaceOpacity} />}
          </>
        )}
      </group>
    </group>
  )
}

export default memo(RolodexCard)
