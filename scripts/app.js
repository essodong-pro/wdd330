/**
 * Main application entry point for Week 6 Features & Logic.
 */
document.addEventListener('DOMContentLoaded', async () => {
    console.log("The Movie & TV Hub initialized - Week 6 Core Features Loaded");

    const searchInput = document.getElementById('search-input');
    const searchBtn = document.getElementById('search-btn');
    const watchlistBtnNav = document.getElementById('watchlist-btn');
    const mainContent = document.querySelector('.main-content');

    // Modal Elements
    const mediaModal = document.getElementById('media-modal');
    const modalBody = document.getElementById('modal-body');
    const modalCloseBtn = document.getElementById('modal-close-btn');

    // Keep backup of original home content to restore if home/search is cleared
    const homeHTML = mainContent.innerHTML;

    // Close modal function
    function closeModal() {
        mediaModal.classList.add('hidden');
        mediaModal.setAttribute('aria-hidden', 'true');
        modalBody.innerHTML = ''; // Clear content/stop video playback
    }

    modalCloseBtn.addEventListener('click', closeModal);
    window.addEventListener('click', (e) => {
        if (e.target === mediaModal) {
            closeModal();
        }
    });

    // Handle Card Click (Opens Modal, Shows Details, Fetches & Embeds YouTube Trailer)
    async function handleCardClick(item, mediaType) {
        const type = item.media_type || mediaType || 'movie';
        const title = item.title || item.name;
        const overview = item.overview || 'No description available.';
        const releaseDate = item.release_date || item.first_air_date || 'N/A';
        const posterPath = item.poster_path
            ? `https://image.tmdb.org/t/p/w500${item.poster_path}`
            : 'https://via.placeholder.com/500x750?text=No+Image';

        const videos = await apiService.getVideos(type, item.id);
        const trailer = videos.find(v => v.site === 'YouTube' && (v.type === 'Trailer' || v.type === 'Teaser'));

        let trailerHTML = '';
        if (trailer) {
            trailerHTML = `
                <div class="trailer-container" style="margin-top: 1.5rem; position: relative; padding-bottom: 56.25%; height: 0; overflow: hidden;">
                    <iframe src="https://www.youtube.com/embed/${trailer.key}" title="Official Trailer" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: 0; border-radius: 8px;" allowfullscreen></iframe>
                </div>
            `;
        } else {
            trailerHTML = `<p style="margin-top: 1.5rem; color: var(--text-secondary);">No official trailer available.</p>`;
        }

        modalBody.innerHTML = `
            <div class="modal-details-container" style="display: flex; gap: 1.5rem; flex-wrap: wrap;">
                <img src="${posterPath}" alt="${title}" style="width: 180px; border-radius: 8px; object-fit: cover; max-height: 270px;">
                <div style="flex: 1; min-width: 250px;">
                    <h2>${title}</h2>
                    <p style="margin: 0.5rem 0; color: var(--text-secondary);"><strong>Release Date:</strong> ${releaseDate}</p>
                    <p style="margin: 0.5rem 0; color: var(--text-secondary);"><strong>Rating:</strong> ⭐ ${item.vote_average ? item.vote_average.toFixed(1) : 'NR'}</p>
                    <p style="margin-top: 0.75rem; font-size: 0.9rem;">${overview}</p>
                    <button id="add-watchlist-btn" style="margin-top: 1rem; background: var(--accent-red); color: white; border: none; padding: 0.4rem 0.8rem; border-radius: 6px; cursor: pointer; font-weight: 600; font-size: 0.85rem;">
                        ⭐ Add to Watchlist
                    </button>
                </div>
            </div>
            ${trailerHTML}
        `;

        const watchlistBtn = document.getElementById('add-watchlist-btn');
        const isInWatchlist = watchlistManager.isItemInWatchlist(item.id);
        if (isInWatchlist) {
            watchlistBtn.textContent = '❌ Remove from Watchlist';
        }

        watchlistBtn.addEventListener('click', () => {
            watchlistManager.toggleItem(item);
            const nowInWatchlist = watchlistManager.isItemInWatchlist(item.id);
            watchlistBtn.textContent = nowInWatchlist ? '❌ Remove from Watchlist' : '⭐ Add to Watchlist';

            // If currently viewing the watchlist page, refresh it instantly
            if (document.getElementById('watchlist-grid')) {
                showWatchlistPage();
            }
        });

        mediaModal.classList.remove('hidden');
        mediaModal.setAttribute('aria-hidden', 'false');
    }

    // Display Watchlist Page View
    function showWatchlistPage() {
        const savedItems = watchlistManager.getWatchlist();

        mainContent.innerHTML = `
            <section class="media-section">
                <h2>My Watchlist</h2>
                <div id="watchlist-grid" class="media-grid"></div>
            </section>
        `;

        if (savedItems.length === 0) {
            document.getElementById('watchlist-grid').innerHTML = `
                <p class="no-results">Your watchlist is currently empty. Click on any movie or TV show to add it!</p>
            `;
            return;
        }

        uiRenderer.renderMediaGrid(savedItems, 'watchlist-grid', handleCardClick);
    }

    // Initial Trending Load
    uiRenderer.renderSpinner('trending-movies-grid');
    uiRenderer.renderSpinner('trending-tv-grid');

    const [movies, tvShows] = await Promise.all([
        apiService.getTrendingMovies(),
        apiService.getTrendingTVShows()
    ]);

    uiRenderer.renderMediaGrid(movies, 'trending-movies-grid', handleCardClick);
    uiRenderer.renderMediaGrid(tvShows, 'trending-tv-grid', handleCardClick);

    // Search Handler Function
    async function handleSearch() {
        const query = searchInput.value.trim();
        if (!query) return;

        mainContent.innerHTML = `
            <section class="media-section">
                <h2>Search Results for "${query}"</h2>
                <div id="search-results-grid" class="media-grid"></div>
            </section>
        `;
        uiRenderer.renderSpinner('search-results-grid');

        const results = await apiService.searchMulti(query);
        const filteredResults = results.filter(item => item.media_type === 'movie' || item.media_type === 'tv');

        if (filteredResults.length === 0) {
            document.getElementById('search-results-grid').innerHTML = `
                <p class="no-results">No matches found for "${query}". Try searching for something else!</p>
            `;
            return;
        }

        uiRenderer.renderMediaGrid(filteredResults, 'search-results-grid', handleCardClick);
    }

    // Event Listeners
    searchBtn.addEventListener('click', handleSearch);
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleSearch();
        }
    });

    // Clicking the "Watchlist" button in header opens the watchlist view
    watchlistBtnNav.addEventListener('click', showWatchlistPage);

    // Clicking logo/title can return home
    document.querySelector('.logo-container').style.cursor = 'pointer';
    document.querySelector('.logo-container').addEventListener('click', () => {
        mainContent.innerHTML = homeHTML;
        loadTrending();
    });

    async function loadTrending() {
        uiRenderer.renderSpinner('trending-movies-grid');
        uiRenderer.renderSpinner('trending-tv-grid');
        const [m, tv] = await Promise.all([
            apiService.getTrendingMovies(),
            apiService.getTrendingTVShows()
        ]);
        uiRenderer.renderMediaGrid(m, 'trending-movies-grid', handleCardClick);
        uiRenderer.renderMediaGrid(tv, 'trending-tv-grid', handleCardClick);
    }
});