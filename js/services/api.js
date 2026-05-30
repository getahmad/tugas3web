/**
 * API Service for SITTA UT
 * Handles initial fetch of dummy data from JSON and persistence using local storage.
 */
const ApiService = {
    STORAGE_KEY: 'sitta_data_v3',

    /**
     * Loads the initial data set.
     * Checks localStorage first. If not found, fetches from data/dataBahanAjar.json
     * @returns {Promise<Object>} The state object
     */
    async loadData() {
        const cached = localStorage.getItem(this.STORAGE_KEY);
        if (cached) {
            try {
                return JSON.parse(cached);
            } catch (e) {
                console.error("Failed to parse cached data, fetching fresh data...", e);
            }
        }

        try {
            const response = await fetch('data/dataBahanAjar.json');
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            this.saveData(data);
            return data;
        } catch (error) {
            console.error("Error fetching dataBahanAjar.json:", error);
            // Return empty structure if all fails to prevent crashes
            return {
                upbjjList: [],
                kategoriList: [],
                pengirimanList: [],
                paket: [],
                stok: [],
                tracking: []
            };
        }
    },

    /**
     * Persists the current state to localStorage
     * @param {Object} data The state to save
     */
    saveData(data) {
        try {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data));
        } catch (e) {
            console.error("Failed to save data to localStorage:", e);
        }
    },

    /**
     * Clears cached data in localStorage and forces a reload from JSON
     */
    resetData() {
        localStorage.removeItem(this.STORAGE_KEY);
        window.location.reload();
    }
};
