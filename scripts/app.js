/**
 * Main application entry point for Week 5 Initialization.
 */
document.addEventListener('DOMContentLoaded', async () => {
    console.log("The Movie & TV Hub initialized - Week 5 Foundation Loaded");

    // Display loading spinners while fetching
    uiRenderer.renderSpinner('trending-movies-grid');
    uiRenderer.renderSpinner('trending-tv-grid');

    // Fetch and render trending data concurrently
    const [movies, tvShows] = await Promise.all([
        apiService.getTrendingMovies(),
        apiService.getTrendingTVShows()
    ]);

    uiRenderer.renderMediaGrid(movies, 'trending-movies-grid');
    uiRenderer.renderMediaGrid(tvShows, 'trending-tv-grid');
});