require('dotenv').config();
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

// MongoDB connection
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('MongoDB connected for import'))
.catch(err => {
  console.error('MongoDB connection error:', err);
  process.exit(1);
});

// Define Schemas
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
const substitutionSchema = new mongoose.Schema({
  ingredient: String,
  substitutes: [String],
});

const Recipe = mongoose.model('Recipe', recipeSchema);
const Substitution = mongoose.model('Substitution', substitutionSchema);

// Read JSON files
const recipes = JSON.parse(fs.readFileSync(path.join(__dirname, 'recipes.json'), 'utf-8'));
const substitutionsRaw = JSON.parse(fs.readFileSync(path.join(__dirname, 'substitutions.json'), 'utf-8'));

// Convert substitutions object to array
const substitutions = Object.entries(substitutionsRaw).map(([ingredient, substitutes]) => ({
  ingredient,
  substitutes,
}));

// Import data function
async function importData() {
  try {
    await Recipe.deleteMany({});
    await Substitution.deleteMany({});

    await Recipe.insertMany(recipes);
    await Substitution.insertMany(substitutions);

    console.log('Data successfully imported!');
    process.exit();
  } catch (error) {
    console.error('Error importing data:', error);
    process.exit(1);
  }
}

importData();
