const API_KEY = 'b714efbb9574c5ca96bc00faf1c87a8d';
const BASE_URL = 'https://api.themoviedb.org/3';

/**
 * Base fetch helper for handling API network requests safely.
 */
async function fetchFromAPI(endpoint) {
    try {
        const response = await fetch(`${BASE_URL}${endpoint}`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        return data.results !== undefined ? data.results : data;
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
        return await fetchFromAPI('/trending/movie/day?api_key=' + API_KEY);
    },

    async getTrendingTVShows() {
        return await fetchFromAPI('/trending/tv/day?api_key=' + API_KEY);
    },

    async searchMulti(query) {
        return await fetchFromAPI(`/search/multi?api_key=${API_KEY}&query=${encodeURIComponent(query)}`);
    },

    async getVideos(mediaType, id) {
        // mediaType should be 'movie' or 'tv'
        const data = await fetchFromAPI(`/${mediaType}/${id}/videos?api_key=${API_KEY}`);
        return data || [];
    }
};