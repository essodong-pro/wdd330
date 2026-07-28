/**
 * UI Renderer Module for building dynamic components.
 */
const uiRenderer = {
    /**
     * Renders a collection of media objects into a targeted DOM grid container.
     */
    renderMediaGrid(items, containerElementId, onCardClick) {
        const container = document.getElementById(containerElementId);
        if (!container) return;

        if (!items || items.length === 0) {
            container.innerHTML = `<p class="no-results">No media items available.</p>`;
            return;
        }

        container.innerHTML = items.map(item => {
            const title = item.title || item.name;
            const releaseDate = item.release_date || item.first_air_date || 'N/A';
            const year = releaseDate.split('-')[0];
            const posterPath = item.poster_path
                ? `https://image.tmdb.org/t/p/w500${item.poster_path}`
                : 'https://via.placeholder.com/500x750?text=No+Image';
            const rating = item.vote_average ? item.vote_average.toFixed(1) : 'NR';

            return `
                <div class="media-card" data-id="${item.id}" data-type="${item.media_type || (containerElementId.includes('tv') ? 'tv' : 'movie')}">
                    <img src="${posterPath}" alt="${title} poster" class="media-poster" loading="lazy">
                    <div class="media-info">
                        <h3 class="media-title" title="${title}">${title}</h3>
                        <div class="media-meta">
                            <span class="media-year">${year}</span>
                            <span class="media-rating">⭐ ${rating}</span>
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        // Attach click listeners to each rendered card
        const cardElements = container.querySelectorAll('.media-card');
        cardElements.forEach(card => {
            card.addEventListener('click', () => {
                const id = card.getAttribute('data-id');
                const type = card.getAttribute('data-type');
                const clickedItem = items.find(i => i.id == id);
                if (onCardClick && clickedItem) {
                    onCardClick(clickedItem, type);
                }
            });
        });
    },

    /**
     * Renders a loading spinner within the grid.
     */
    renderSpinner(containerElementId) {
        const container = document.getElementById(containerElementId);
        if (!container) return;
        container.innerHTML = `
            <div class="spinner-container">
                <div class="spinner"></div>
            </div>
        `;
    }
};