/**
 * Root Vue Application: app.js
 * Initializes the main Vue instance, coordinates global state, and connects event handlers.
 */
new Vue({
    el: '#app',
    data() {
        return {
            tab: 'stok', // Active routing tab: 'stok' | 'tracking' | 'order'
            state: {
                upbjjList: [],
                kategoriList: [],
                pengirimanList: [],
                paket: [],
                stok: [],
                tracking: []
            }
        };
    },
    async created() {
        // Load initial state from local storage or JSON file
        const data = await ApiService.loadData();
        this.state = data;
    },
    methods: {
        /**
         * Add a new stock item
         * @param {Object} newItem 
         */
        handleAddStock(newItem) {
            this.state.stok.push(newItem);
            ApiService.saveData(this.state);
            
            // Pop success confirmation using app-modal
            if (this.$refs.modal) {
                this.$refs.modal.show({
                    title: '🎉 Penambahan Berhasil',
                    body: `Bahan Ajar "${newItem.judul}" (${newItem.kode}) berhasil ditambahkan ke daftar stok di Rak ${newItem.lokasiRak}.`,
                    confirmText: 'Selesai'
                });
            }
        },

        /**
         * Update an existing stock item
         * @param {Object} updatedItem 
         */
        handleUpdateStock(updatedItem) {
            const index = this.state.stok.findIndex(item => item.kode === updatedItem.kode);
            if (index !== -1) {
                // Vue 2 Reactivity-safe set
                Vue.set(this.state.stok, index, updatedItem);
                ApiService.saveData(this.state);
                
                if (this.$refs.modal) {
                    this.$refs.modal.show({
                        title: '✏️ Pembaruan Berhasil',
                        body: `Data Bahan Ajar "${updatedItem.judul}" (${updatedItem.kode}) berhasil diperbarui secara langsung.`,
                        confirmText: 'Selesai'
                    });
                }
            }
        },

        /**
         * Delete a stock item
         * @param {String} kode 
         */
        handleDeleteStock(kode) {
            const deletedItem = this.state.stok.find(item => item.kode === kode);
            const judul = deletedItem ? deletedItem.judul : '';

            this.state.stok = this.state.stok.filter(item => item.kode !== kode);
            ApiService.saveData(this.state);

            if (this.$refs.modal) {
                this.$refs.modal.show({
                    title: '🗑️ Data Dihapus',
                    body: `Bahan Ajar "${judul}" (${kode}) telah dihapus secara permanen dari sistem.`,
                    confirmText: 'Tutup'
                });
            }
        },

        /**
         * Create a new Delivery Order
         * @param {Object} payload { doId, doDetails }
         */
        handleNewDO(payload) {
            const newDoObject = {};
            newDoObject[payload.doId] = payload.doDetails;

            this.state.tracking.push(newDoObject);
            ApiService.saveData(this.state);

            // Dynamically change tab to 'tracking' so user can see it
            this.tab = 'tracking';
            
            // Set search input in tracking component automatically!
            this.$nextTick(() => {
                // Accessing child components is possible via children or standard event-driven approach
                // We will let the tracking list show the newest automatically (sorted/displayed at the end or start)
            });
        },

        /**
         * Update shipment progress for an existing DO
         * @param {Object} payload { doId, status, progress: { waktu, keterangan } }
         */
        handleUpdateProgress(payload) {
            const { doId, status, progress } = payload;
            
            // Find target DO item inside the array of objects
            const doObj = this.state.tracking.find(item => item[doId] !== undefined);
            if (doObj) {
                // Update overall shipment status
                doObj[doId].status = status;
                
                // Ensure perjalanan array exists
                if (!doObj[doId].perjalanan) {
                    Vue.set(doObj[doId], 'perjalanan', []);
                }
                
                // Add new history node at the beginning (latest first)
                doObj[doId].perjalanan.unshift(progress);
                
                // Save updated state to localStorage
                ApiService.saveData(this.state);

                if (this.$refs.modal) {
                    this.$refs.modal.show({
                        title: '📍 Progress Diperbarui',
                        body: `Status pengiriman DO "${doId}" berhasil diubah menjadi "${status}" dan riwayat perjalanan telah dicatat.`,
                        confirmText: 'Tutup'
                    });
                }
            }
        }
    }
});
