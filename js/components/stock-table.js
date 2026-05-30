/**
 * Component: <ba-stock-table>
 * Handles listing, filtering, sorting, and CRUD (add/edit/delete) operations for stock data.
 */
Vue.component('ba-stock-table', {
    template: '#tpl-stock',
    props: {
        items: {
            type: Array,
            required: true
        },
        upbjjList: {
            type: Array,
            required: true
        },
        kategoriList: {
            type: Array,
            required: true
        }
    },
    data() {
        return {
            filterUpbjj: '',
            filterKategori: '',
            filterReorder: false,
            sortBy: 'judul',
            sortOrder: 'asc',
            showForm: false,
            isEdit: false,
            form: this.getEmptyForm(),
            errors: {},
        };
    },
    computed: {
        /**
         * Computes filtered and sorted stock items reactively.
         * Only recomputes when filter variables or items array change.
         */
        filteredItems() {
            let result = [...this.items];

            // 1. Filter by UPBJJ
            if (this.filterUpbjj) {
                result = result.filter(item => item.upbjj === this.filterUpbjj);
                
                // 2. Dependent Filter: Kategori (Only applies if UPBJJ is also selected)
                if (this.filterKategori) {
                    result = result.filter(item => item.kategori === this.filterKategori);
                }
            }

            // 3. Filter by Re-order warning (qty < safety OR qty == 0)
            if (this.filterReorder) {
                result = result.filter(item => item.qty < item.safety || item.qty === 0);
            }

            // 4. Sort Items
            result.sort((a, b) => {
                let valA = a[this.sortBy];
                let valB = b[this.sortBy];

                // Case-insensitive comparisons for strings
                if (typeof valA === 'string') {
                    valA = valA.toLowerCase();
                    valB = valB.toLowerCase();
                }

                if (valA < valB) return this.sortOrder === 'asc' ? -1 : 1;
                if (valA > valB) return this.sortOrder === 'asc' ? 1 : -1;
                return 0;
            });

            return result;
        },

        /**
         * Calculates total quantity of all items in stock
         */
        totalQty() {
            return this.items.reduce((total, item) => total + (Number(item.qty) || 0), 0);
        },

        /**
         * Calculates number of unique items requiring a re-order
         */
        reorderCount() {
            return this.items.filter(item => item.qty < item.safety || item.qty === 0).length;
        }
    },
    watch: {
        // Watch UPBJJ filter to reset Kategori filter when UPBJJ is cleared
        filterUpbjj(newVal) {
            if (!newVal) {
                this.filterKategori = '';
            }
        }
    },
    methods: {
        getEmptyForm() {
            return {
                kode: '',
                judul: '',
                kategori: '',
                upbjj: '',
                lokasiRak: '',
                harga: '',
                qty: '',
                safety: '',
                catatanHTML: ''
            };
        },

        resetFilters() {
            this.filterUpbjj = '';
            this.filterKategori = '';
            this.filterReorder = false;
            this.sortBy = 'judul';
            this.sortOrder = 'asc';
        },

        openAddForm() {
            this.errors = {};
            this.form = this.getEmptyForm();
            this.isEdit = false;
            this.showForm = true;
            // Scroll to form smoothly
            this.$nextTick(() => {
                const el = document.getElementById('form-kode');
                if (el) el.focus();
            });
        },

        openEditForm(item) {
            this.errors = {};
            // Deep copy of the item to prevent modifying in table before saving
            this.form = JSON.parse(JSON.stringify(item));
            this.isEdit = true;
            this.showForm = true;
            this.$nextTick(() => {
                const el = document.getElementById('form-judul');
                if (el) el.focus();
            });
        },

        closeForm() {
            this.showForm = false;
            this.form = this.getEmptyForm();
            this.errors = {};
        },

        validateForm() {
            const errs = {};
            if (!this.form.kode || !this.form.kode.trim()) {
                errs.kode = 'Kode mata kuliah wajib diisi';
            } else if (!this.isEdit && this.items.some(item => item.kode.toLowerCase() === this.form.kode.trim().toLowerCase())) {
                errs.kode = 'Kode mata kuliah sudah terdaftar';
            }

            if (!this.form.judul || !this.form.judul.trim()) {
                errs.judul = 'Judul mata kuliah wajib diisi';
            }

            if (!this.form.kategori) {
                errs.kategori = 'Kategori wajib dipilih';
            }

            if (!this.form.upbjj) {
                errs.upbjj = 'UT Daerah wajib dipilih';
            }

            if (!this.form.lokasiRak || !this.form.lokasiRak.trim()) {
                errs.lokasiRak = 'Lokasi rak wajib diisi';
            }

            if (this.form.harga === '' || this.form.harga === null) {
                errs.harga = 'Harga wajib diisi';
            } else if (Number(this.form.harga) < 0) {
                errs.harga = 'Harga tidak boleh negatif';
            }

            if (this.form.qty === '' || this.form.qty === null) {
                errs.qty = 'Stok wajib diisi';
            } else if (Number(this.form.qty) < 0) {
                errs.qty = 'Stok tidak boleh negatif';
            }

            if (this.form.safety === '' || this.form.safety === null) {
                errs.safety = 'Safety stock wajib diisi';
            } else if (Number(this.form.safety) < 0) {
                errs.safety = 'Safety stock tidak boleh negatif';
            }

            this.errors = errs;
            return Object.keys(errs).length === 0;
        },

        submitForm() {
            if (!this.validateForm()) {
                return;
            }

            const itemData = {
                ...this.form,
                kode: this.form.kode.trim().toUpperCase(),
                judul: this.form.judul.trim(),
                lokasiRak: this.form.lokasiRak.trim().toUpperCase(),
                harga: Number(this.form.harga),
                qty: Number(this.form.qty),
                safety: Number(this.form.safety),
                catatanHTML: this.form.catatanHTML ? this.form.catatanHTML.trim() : ''
            };

            if (this.isEdit) {
                this.$emit('update-item', itemData);
            } else {
                this.$emit('add-item', itemData);
            }

            this.closeForm();
        },

        deleteItem(item) {
            // Panggil modal konfirmasi global
            const modal = this.$root.$refs.modal;
            if (modal) {
                modal.show({
                    title: '⚠️ Konfirmasi Hapus',
                    body: `Apakah Anda yakin ingin menghapus data bahan ajar "${item.judul}" (${item.kode})? Tindakan ini tidak dapat dibatalkan.`,
                    confirmText: 'Hapus',
                    confirmClass: 'btn-danger',
                    onConfirm: () => {
                        this.$emit('delete-item', item.kode);
                    }
                });
            } else {
                // Fallback if modal is not loaded
                if (confirm(`Hapus "${item.judul}"?`)) {
                    this.$emit('delete-item', item.kode);
                }
            }
        }
    },
    filters: {
        formatCurrency(val) {
            if (val === undefined || val === null) return 'Rp 0';
            return 'Rp ' + Number(val).toLocaleString('id-ID');
        },
        formatBuah(val) {
            if (val === undefined || val === null) return '0 buah';
            return Number(val).toLocaleString('id-ID') + ' buah';
        }
    }
});
