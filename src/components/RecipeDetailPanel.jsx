import { localized, localizedArray } from '../i18n.js'

export default function RecipeDetailPanel({ recipe, isOpen, onClose, language = 'en', text }) {
  if (!recipe) return <aside className={`detail-panel ${isOpen ? 'is-open' : ''}`} aria-hidden={!isOpen} />

  const title = localized(recipe.title, language)
  const category = localized(recipe.category, language)
  const shortDescription = localized(recipe.shortDescription, language)
  const flavor = localized(recipe.flavor, language)
  const time = localized(recipe.time, language)
  const difficulty = localized(recipe.difficulty, language)
  const mainIngredient = localized(recipe.mainIngredient, language)
  const region = localized(recipe.region, language)
  const flavorTags = localizedArray(recipe.flavorTags, language)
  const ingredients = localizedArray(recipe.ingredients, language)
  const steps = localizedArray(recipe.steps, language)
  const notes = localized(recipe.notes, language)

  return (
    <aside className={`detail-panel ${isOpen ? 'is-open' : ''}`} aria-hidden={!isOpen}>
      <div className="detail-panel-inner">
        <button className="close-button" type="button" onClick={onClose} aria-label={text.closeDetail}>
          ×
        </button>

        <p className="eyebrow">{recipe.archiveCode} / {category}</p>
        <h2>{title}</h2>
        <p className="flavor-copy">{shortDescription}</p>
        <p className="flavor-note">{flavor}</p>

        <div className="spec-grid" aria-label={text.recipeDetail}>
          <span>
            <small>{text.time}</small>
            <strong>{time}</strong>
          </span>
          <span>
            <small>{text.difficulty}</small>
            <strong>{difficulty}</strong>
          </span>
          <span>
            <small>{text.main}</small>
            <strong>{mainIngredient}</strong>
          </span>
          <span>
            <small>{text.region}</small>
            <strong>{region}</strong>
          </span>
        </div>

        <section>
          <h3>{text.flavorTags}</h3>
          <div className="tag-row">
            {flavorTags.map((tag, index) => (
              <span key={`${index}-${tag}`}>{tag}</span>
            ))}
          </div>
        </section>

        <section>
          <h3>{text.ingredients}</h3>
          <ul className="ingredient-list">
            {ingredients.map((ingredient, index) => (
              <li key={`${index}-${ingredient}`}>{ingredient}</li>
            ))}
          </ul>
        </section>

        <section>
          <h3>{text.procedure}</h3>
          <ol className="step-list">
            {steps.map((step, index) => (
              <li key={`${index}-${step}`}>{step}</li>
            ))}
          </ol>
        </section>

        <section>
          <h3>{text.pairingNotes}</h3>
          <p className="pairing-copy">{notes}</p>
        </section>
      </div>
    </aside>
  )
}
