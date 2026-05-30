/**
 * Component: <do-tracking>
 * Handles searching, tracking, and updating progress timeline of Delivery Orders.
 */
Vue.component('do-tracking', {
    template: '#tpl-tracking',
    props: {
        data: {
            type: Array,
            required: true
        }
    },
    data() {
        return {
            searchQuery: '',
            activeSearch: '',
            progressForm: {},
            progressErrors: {}
        };
    },
    computed: {
        /**
         * Flattens the array of objects `[ { "DO2025-0001": { ... } } ]`
         * into a clean flat array: `[ { id: "DO2025-0001", ... } ]`
         */
        flatTracking() {
            const list = [];
            if (!this.data) return list;
            
            this.data.forEach(item => {
                Object.keys(item).forEach(key => {
                    list.push({
                        id: key,
                        ...item[key]
                    });
                });
            });
            return list;
        },

        /**
         * Computes matching tracking items based on Nomor DO or NIM
         */
        filteredTracking() {
            const list = this.flatTracking;
            if (!this.activeSearch) {
                return list; // Return all items if no active search query
            }

            const query = this.activeSearch.toLowerCase();
            return list.filter(item => {
                const idMatch = item.id.toLowerCase().includes(query);
                const nimMatch = item.nim && item.nim.includes(query);
                return idMatch || nimMatch;
            });
        }
    },
    watch: {
        // Dynamically initialize form state for DO items to maintain reactivity in Vue 2
        flatTracking: {
            immediate: true,
            handler(newList) {
                if (!newList) return;
                newList.forEach(item => {
                    if (!this.progressForm[item.id]) {
                        Vue.set(this.progressForm, item.id, {
                            status: item.status || 'Dalam Perjalanan',
                            keterangan: ''
                        });
                        Vue.set(this.progressErrors, item.id, '');
                    }
                });
            }
        }
    },
    methods: {
        performSearch() {
            this.activeSearch = this.searchQuery.trim();
        },

        clearSearch() {
            this.searchQuery = '';
            this.activeSearch = '';
        },

        getStatusBadgeClass(status) {
            switch (status) {
                case 'Terkirim':
                    return 'badge-aman';
                case 'Gagal Dikirim':
                    return 'badge-kosong';
                case 'Dalam Perjalanan':
                case 'Transit':
                case 'Sedang Dikirim':
                default:
                    return 'badge-menipis';
            }
        },

        /**
         * Formats JavaScript date to Indonesian locale timestamp string (e.g. "2026-05-30 21:40:11")
         */
        getFormattedTimestamp() {
            const now = new Date();
            const year = now.getFullYear();
            const month = String(now.getMonth() + 1).padStart(2, '0');
            const day = String(now.getDate()).padStart(2, '0');
            
            const hours = String(now.getHours()).padStart(2, '0');
            const minutes = String(now.getMinutes()).padStart(2, '0');
            const seconds = String(now.getSeconds()).padStart(2, '0');
            
            return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
        },

        submitProgress(doId) {
            const form = this.progressForm[doId];
            if (!form.keterangan || !form.keterangan.trim()) {
                Vue.set(this.progressErrors, doId, 'Keterangan progress wajib diisi');
                return;
            }

            Vue.set(this.progressErrors, doId, '');

            const timestamp = this.getFormattedTimestamp();
            
            // Emit progress update to parent component
            this.$emit('update-progress', {
                doId: doId,
                status: form.status,
                progress: {
                    waktu: timestamp,
                    keterangan: form.keterangan.trim()
                }
            });

            // Reset only the description field after saving successfully
            form.keterangan = '';
        }
    },
    filters: {
        formatCurrency(val) {
            if (val === undefined || val === null) return 'Rp 0';
            return 'Rp ' + Number(val).toLocaleString('id-ID');
        },
        formatIndonesiaDate(val) {
            if (!val) return '';
            
            // Expected format: YYYY-MM-DD
            const parts = val.split('-');
            if (parts.length !== 3) return val;
            
            const monthNames = [
                "Januari", "Februari", "Maret", "April", "Mei", "Juni", 
                "Juli", "Agustus", "September", "Oktober", "November", "Desember"
            ];
            
            const day = parseInt(parts[2], 10);
            const monthIndex = parseInt(parts[1], 10) - 1;
            const year = parts[0];
            
            return `${day} ${monthNames[monthIndex]} ${year}`;
        }
    }
});
