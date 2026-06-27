/**
 * Joke Generator Tool
 * Fetches random jokes from JokeAPI
 * Categories: any, programming, knock-knock, general
 */

class JokeGenerator {
  static async getRandomJoke(category = 'any') {
    const validCategories = ['any', 'programming', 'knock-knock', 'general'];
    const cat = validCategories.includes(category.toLowerCase()) ? category.toLowerCase() : 'any';
    
    let apiUrl = 'https://v2.jokeapi.dev/joke/';
    if (cat === 'any') {
      apiUrl += 'Any';
    } else if (cat === 'programming') {
      apiUrl += 'Programming';
    } else if (cat === 'knock-knock') {
      apiUrl += 'Knock-Knock';
    } else {
      apiUrl += 'General';
    }

    try {
      const response = await fetch(apiUrl);
      if (!response.ok) {
        throw new Error(`JokeAPI error: ${response.status}`);
      }

      const data = await response.json();
      
      // Handle two-part jokes (setup + delivery)
      if (data.type === 'twopart') {
        return {
          setup: data.setup,
          punchline: data.delivery,
          category: data.category,
          formatted: `${data.setup}\n\n${data.delivery}`,
        };
      }
      
      // Handle single-line jokes
      return {
        joke: data.joke,
        category: data.category,
        formatted: data.joke,
      };
    } catch (error) {
      throw new Error(`Failed to fetch joke: ${error.message}`);
    }
  }

  static async getJokeByCategory(category) {
    return this.getRandomJoke(category);
  }

  static async getProgrammingJoke() {
    return this.getRandomJoke('programming');
  }

  static async getKnockKnockJoke() {
    return this.getRandomJoke('knock-knock');
  }
}

// Browser export
if (typeof window !== 'undefined') {
  window.JokeGenerator = JokeGenerator;
}

// Node.js export
if (typeof module !== 'undefined' && module.exports) {
  module.exports = JokeGenerator;
}