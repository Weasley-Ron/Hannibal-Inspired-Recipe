import { useEffect, useMemo, useState } from 'react'
import RolodexStage from './components/RolodexStage.jsx'
import RecipeDetailPanel from './components/RecipeDetailPanel.jsx'
import { localized } from './i18n.js'
import { recipes } from './recipeData.js'
import { uiText } from './uiText.js'

function wrapIndex(value, length) {
  return ((value % length) + length) % length
}

export default function App() {
  const [rotationPosition, setRotationPosition] = useState(0)
  const [mode, setMode] = useState('establish')
  const [language, setLanguage] = useState('en')
  const [isRandomizing, setIsRandomizing] = useState(false)
  const [randomSpinDegrees, setRandomSpinDegrees] = useState(0)
  const activeIndex = useMemo(() => wrapIndex(rotationPosition, recipes.length), [rotationPosition])
  const activeRecipe = useMemo(() => recipes[activeIndex], [activeIndex])
  const t = uiText[language]

  const enterInspect = () => setMode('inspect')
  const enterDetail = () => setMode('detail')

  const spinRandomRecipe = () => {
    if (isRandomizing || mode === 'detail') return

    const currentIndex = wrapIndex(rotationPosition, recipes.length)
    let targetIndex = Math.floor(Math.random() * recipes.length)
    if (targetIndex === currentIndex) {
      targetIndex = wrapIndex(targetIndex + 1 + Math.floor(Math.random() * (recipes.length - 1)), recipes.length)
    }

    const delta = wrapIndex(targetIndex - currentIndex, recipes.length)
    const fullTurns = 2 + Math.floor(Math.random() * 3)
    const totalSteps = fullTurns * recipes.length + delta
    const knobTurns = 720 + Math.floor(Math.random() * 721)

    setIsRandomizing(true)
    setRandomSpinDegrees((current) => current + knobTurns)
    window.requestAnimationFrame(() => {
      setRotationPosition((current) => current + totalSteps)
    })
    window.setTimeout(() => setIsRandomizing(false), 1580)
  }

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        if (mode === 'detail') setMode('inspect')
        else if (mode === 'inspect') setMode('establish')
      }

      if (mode === 'inspect' && !isRandomizing && (event.key === 'ArrowDown' || event.key === 'ArrowRight')) {
        setRotationPosition((current) => current + 1)
      }
      if (mode === 'inspect' && !isRandomizing && (event.key === 'ArrowUp' || event.key === 'ArrowLeft')) {
        setRotationPosition((current) => current - 1)
      }
      if (mode === 'establish' && event.key === 'Enter') enterInspect()
      if (mode === 'inspect' && event.key === 'Enter') enterDetail()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [mode, isRandomizing])

  return (
    <main className={`app-shell mode-${mode} lang-${language} ${isRandomizing ? 'is-randomizing' : ''}`} lang={language === 'zh' ? 'zh-CN' : 'en'}>
      <div className="cinema-vignette" aria-hidden="true" />
      <div className="desk-texture" aria-hidden="true" />

      <header className="archive-title">
        <p>{t.subtitle}</p>
        <h1>{t.title}</h1>
      </header>

      <div className="language-switch" aria-label="Language switcher">
        <span>LANGUAGE</span>
        <button type="button" className={language === 'en' ? 'is-active' : ''} aria-pressed={language === 'en'} onClick={() => setLanguage('en')}>
          EN
        </button>
        <em>/</em>
        <button type="button" className={language === 'zh' ? 'is-active' : ''} aria-pressed={language === 'zh'} onClick={() => setLanguage('zh')}>
          中
        </button>
      </div>

      <div className="lens-controls" aria-label="Camera mode controls">
        {mode === 'establish' && (
          <button type="button" onClick={enterInspect}>
            <span>{t.inspectArchive}</span>
            <small>{t.pushCameraIn}</small>
          </button>
        )}
        {mode === 'inspect' && (
          <>
            <button type="button" onClick={enterDetail}>
              <span>{t.inspectRecipe}</span>
              <small>{t.pullCurrentCard}</small>
            </button>
            <button type="button" onClick={() => setMode('establish')}>
              <span>{t.fullProp}</span>
              <small>{t.wideShot}</small>
            </button>
          </>
        )}
        {mode === 'detail' && (
          <button type="button" onClick={() => setMode('inspect')}>
            <span>{t.backToWheel}</span>
            <small>{t.returnCard}</small>
          </button>
        )}
      </div>

      <RolodexStage
        recipes={recipes}
        activeIndex={activeIndex}
        rotationPosition={rotationPosition}
        setRotationPosition={setRotationPosition}
        mode={mode}
        language={language}
        text={t}
        isRandomizing={isRandomizing}
        randomSpinDegrees={randomSpinDegrees}
        onInspect={enterInspect}
        onDetail={enterDetail}
        onRandom={spinRandomRecipe}
      />

      <RecipeDetailPanel recipe={activeRecipe} isOpen={mode === 'detail'} onClose={() => setMode('inspect')} language={language} text={t} />

      <footer className="archive-footer" aria-hidden={mode === 'detail'}>
        <span>{activeRecipe.archiveCode}</span>
        <b>{localized(activeRecipe.title, language)}</b>
        <span>
          {mode === 'establish'
            ? `${t.dragProp} / ${t.inspectArchive}`
            : mode === 'inspect'
              ? `${t.scrollOneRecipeCard} / ${t.randomKnob}`
              : t.cardExtracted}
        </span>
      </footer>
    </main>
  )
}
