const API_KEY = 'YOUR_TMDB_API_KEY_PLACEHOLDER'; // Replace with valid TMDb API key during testing
const BASE_URL = 'https://api.themoviedb.org/3';

/**
 * Base fetch helper for handling API network requests safely.
 */
async function fetchFromAPI(endpoint) {
    try {
        const response = await fetch(`${BASE_URL}${endpoint}?api_key=${API_KEY}`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        return data.results;
    } catch (error) {
        console.error("API Fetch Error:", error);
        return [];
    }
}

/**
 * Service module handling TMDb network requests.
 */
const apiService = {
    async getTrendingMovies() {
        return await fetchFromAPI('/trending/movie/day');
    },

    async getTrendingTVShows() {
        return await fetchFromAPI('/trending/tv/day');
    }
};