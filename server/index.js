require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();
const port = 5000;

// Debug: print Mongo URI to confirm loading (password hide kar sakte hain)
console.log('Mongo URI:', process.env.MONGO_URI ? 'Loaded' : 'Not loaded');

// MongoDB connection
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('MongoDB Atlas connected!'))
.catch(err => console.error('MongoDB Error:', err));

// Define Recipe schema and model
const recipeSchema = new mongoose.Schema({
  id: Number,
  name: String,
  ingredients: [String],
  diet: String,
  steps: [String],
  calories: Number,
  protein: Number,
  difficulty: String,
  cookingTime: Number,
  image: String,
});
const Recipe = mongoose.model('Recipe', recipeSchema);

// Define Substitution schema and model
const substitutionSchema = new mongoose.Schema({
  ingredient: String,
  substitutes: [String],
});
const Substitution = mongoose.model('Substitution', substitutionSchema);

app.use(cors());

// Search recipes API
app.get('/search', async (req, res) => {
  const ingredients = req.query.ingredients ? req.query.ingredients.split(',') : [];
  const diet = req.query.diet ? req.query.diet.toLowerCase() : '';

  try {
    let filter = {};

    if (ingredients.length > 0) {
      filter.ingredients = { $all: ingredients };
    }

    if (diet) {
      filter.diet = diet;
    }

    const recipes = await Recipe.find(filter);
    res.json(recipes);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch recipes', error: err.message });
  }
});

// Substitutions API
app.get('/substitutions', async (req, res) => {
  try {
    const substitutions = await Substitution.find();
    const subsObj = {};
    substitutions.forEach(sub => {
      subsObj[sub.ingredient] = sub.substitutes;
    });
    res.json(subsObj);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch substitutions', error: err.message });
  }
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
