import React, { useState, useEffect } from 'react';
import './index.css';  // CSS file import

function App() {
  const [ingredientInput, setIngredientInput] = useState('');
  const [selectedIngredients, setSelectedIngredients] = useState([]);
  const [dietPreference, setDietPreference] = useState('');
  const [recipes, setRecipes] = useState([]);
  const [substitutions, setSubstitutions] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch('http://localhost:5000/substitutions')
      .then(res => res.json())
      .then(data => setSubstitutions(data))
      .catch(err => console.error(err));
  }, []);

  const addIngredient = () => {
    const ing = ingredientInput.trim().toLowerCase();
    if (ing && !selectedIngredients.includes(ing)) {
      setSelectedIngredients([...selectedIngredients, ing]);
      setIngredientInput('');
    }
  };

  const removeIngredient = (ing) => {
    setSelectedIngredients(selectedIngredients.filter(i => i !== ing));
  };

  const fetchRecipes = () => {
    setLoading(true);
    setError(null);
    const query = new URLSearchParams();
    if (selectedIngredients.length > 0) query.append('ingredients', selectedIngredients.join(','));
    if (dietPreference) query.append('diet', dietPreference);

    fetch(`http://localhost:5000/search?${query.toString()}`)
      .then(res => {
        if (!res.ok) throw new Error('Failed to fetch recipes');
        return res.json();
      })
      .then(data => {
        setRecipes(data);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  };

  return (
    <div className="app-container">
      <h1 className="text-center">Smart Recipe Generator</h1>

      <div className="input-group">
        <input
          type="text"
          placeholder="Add ingredient"
          value={ingredientInput}
          onChange={e => setIngredientInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && addIngredient()}
        />
        <button onClick={addIngredient}>Add</button>
      </div>

      <div className="selected-ingredients-section">
        <h3>Selected Ingredients:</h3>
        {selectedIngredients.length === 0 && <p className="no-recipes">No ingredients added</p>}
        <div>
          {selectedIngredients.map((ing, i) => (
            <span
              key={i}
              className="selected-ingredient"
              onClick={() => removeIngredient(ing)}
              title="Click to remove"
            >
              {ing} &times;
            </span>
          ))}
        </div>
      </div>

      <div className="diet-select-section">
        <label htmlFor="dietPreference">Diet Preference:</label>
        <select
          id="dietPreference"
          value={dietPreference}
          onChange={e => setDietPreference(e.target.value)}
        >
          <option value="">None</option>
          <option value="vegetarian">Vegetarian</option>
          <option value="non-vegetarian">Non-Vegetarian</option>
          <option value="vegan">Vegan</option>
        </select>
      </div>

      <div className="button-section">
        <button onClick={fetchRecipes}>Find Recipes</button>
      </div>

      {loading && <p className="loading">Loading recipes...</p>}
      {error && <p className="error">Error: {error}</p>}

      <div className="recipes-list">
        {recipes.length === 0 && !loading && !error && (
          <p className="no-recipes text-center">No recipes found</p>
        )}
        {recipes.map(recipe => (
          <div key={recipe.id} className="recipe-card">
            <h2>{recipe.name}</h2>
            {recipe.image && (
              <img
                src={recipe.image}
                alt={recipe.name}
                style={{ width: "300px", borderRadius: "12px", marginTop: "10px", marginBottom: "16px" }}
              />
            )}
            <p><b>Ingredients:</b> {recipe.ingredients.join(', ')}</p>
            <p><b>Steps:</b></p>
            <ol>
              {recipe.steps.map((step, idx) => (
                <li key={idx} style={{ marginBottom: 6 }}>{step}</li>
              ))}
            </ol>
            <p><b>Calories:</b> {recipe.calories} kcal</p>
            <p><b>Protein:</b> {recipe.protein} g</p>
            <p><b>Difficulty:</b> {recipe.difficulty}</p>
            <p><b>Cooking Time:</b> {recipe.cookingTime} minutes</p>

            <div>
              <b>Substitution Suggestions:</b>
              <ul>
                {recipe.ingredients.map((ing, i) => (
                  <li key={i}>
                    {ing}: {substitutions[ing] ? substitutions[ing].join(', ') : 'No substitutions'}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
