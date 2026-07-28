/**
 * Watchlist Manager using localStorage.
 */
const watchlistManager = {
    getWatchlist() {
        const items = localStorage.getItem('movie_hub_watchlist');
        return items ? JSON.parse(items) : [];
    },

    saveWatchlist(watchlist) {
        localStorage.setItem('movie_hub_watchlist', JSON.stringify(watchlist));
    },

    isItemInWatchlist(id) {
        const watchlist = this.getWatchlist();
        return watchlist.some(item => item.id == id);
    },

    toggleItem(item) {
        let watchlist = this.getWatchlist();
        const index = watchlist.findIndex(w => w.id == item.id);

        if (index > -1) {
            watchlist.splice(index, 1); // Remove if exists
        } else {
            watchlist.push(item); // Add if not
        }
        this.saveWatchlist(watchlist);
    }
};