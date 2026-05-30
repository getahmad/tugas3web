/**
 * Component: <order-form>
 * Handles creation of new Delivery Orders, automatic sequence number generation, and package details rendering.
 */
Vue.component('order-form', {
    template: '#tpl-order',
    props: {
        paket: {
            type: Array,
            required: true
        },
        ekspedisi: {
            type: Array,
            required: true
        },
        tracking: {
            type: Array,
            required: true
        },
        stok: {
            type: Array,
            required: true
        }
    },
    data() {
        return {
            form: {
                nim: '',
                nama: '',
                ekspedisi: '',
                paket: '',
                tanggalKirim: ''
            },
            errors: {},
            currentYear: new Date().getFullYear()
        };
    },
    mounted() {
        this.setDefaultDate();
    },
    computed: {
        /**
         * Automatically generates the next serial DO number
         * Matches the pattern DO[Year]-[PaddedSequence], e.g. DO2026-0002
         */
        generatedDoNumber() {
            const year = this.currentYear;
            let maxSeq = 0;

            if (this.tracking && this.tracking.length > 0) {
                this.tracking.forEach(item => {
                    Object.keys(item).forEach(key => {
                        // Match format like DO2026-0001 or DO2025-0001
                        const prefix = `DO${year}-`;
                        if (key.startsWith(prefix)) {
                            const seqStr = key.replace(prefix, '');
                            const seq = parseInt(seqStr, 10);
                            if (!isNaN(seq) && seq > maxSeq) {
                                maxSeq = seq;
                            }
                        }
                    });
                });
            }

            const nextSeq = maxSeq + 1;
            const paddedSeq = String(nextSeq).padStart(4, '0'); // 4-digit sequence format matching dataBahanAjar.json
            return `DO${year}-${paddedSeq}`;
        },

        /**
         * Retrieves the currently selected package object from props
         */
        selectedPaket() {
            if (!this.form.paket) return null;
            return this.paket.find(p => p.kode === this.form.paket) || null;
        },

        /**
         * Computes the total price of the selected package
         */
        totalHarga() {
            return this.selectedPaket ? this.selectedPaket.harga : 0;
        },

        /**
         * Formats total price into Indonesian Rupiah format
         */
        totalHargaFormatted() {
            return 'Rp ' + Number(this.totalHarga).toLocaleString('id-ID');
        }
    },
    methods: {
        setDefaultDate() {
            const now = new Date();
            const year = now.getFullYear();
            const month = String(now.getMonth() + 1).padStart(2, '0');
            const day = String(now.getDate()).padStart(2, '0');
            this.form.tanggalKirim = `${year}-${month}-${day}`;
        },

        /**
         * Resolves book title from its code by searching in stock data
         * @param {String} bookCode 
         * @returns {String} The book title or code if not found
         */
        getBookTitle(bookCode) {
            const item = this.stok.find(s => s.kode === bookCode);
            return item ? item.judul : bookCode;
        },

        onPaketChange() {
            // Can be used for triggering audio/haptic/effects if requested
        },

        resetForm() {
            this.form.nim = '';
            this.form.nama = '';
            this.form.ekspedisi = '';
            this.form.paket = '';
            this.setDefaultDate();
            this.errors = {};
        },

        validateForm() {
            const errs = {};
            if (!this.form.nim || !this.form.nim.trim()) {
                errs.nim = 'NIM mahasiswa wajib diisi';
            } else if (!/^\d+$/.test(this.form.nim.trim())) {
                errs.nim = 'NIM hanya boleh berisi angka';
            }

            if (!this.form.nama || !this.form.nama.trim()) {
                errs.nama = 'Nama lengkap mahasiswa wajib diisi';
            }

            if (!this.form.ekspedisi) {
                errs.ekspedisi = 'Layanan ekspedisi wajib dipilih';
            }

            if (!this.form.paket) {
                errs.paket = 'Paket bahan ajar wajib dipilih';
            }

            if (!this.form.tanggalKirim) {
                errs.tanggalKirim = 'Tanggal kirim wajib ditentukan';
            }

            this.errors = errs;
            return Object.keys(errs).length === 0;
        },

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

        submitOrder() {
            if (!this.validateForm()) {
                return;
            }

            const doId = this.generatedDoNumber;
            const orderData = {
                doId: doId,
                doDetails: {
                    nim: this.form.nim.trim(),
                    nama: this.form.nama.trim(),
                    status: 'Dalam Perjalanan',
                    ekspedisi: 'JNE ' + this.form.ekspedisi,
                    tanggalKirim: this.form.tanggalKirim,
                    paket: this.form.paket,
                    total: this.totalHarga,
                    perjalanan: [
                        {
                            waktu: this.getFormattedTimestamp(),
                            keterangan: `Penerimaan di Loket: UT PUSAT (Paket ${this.selectedPaket.nama})`
                        }
                    ]
                }
            };

            // Emit custom event to save the new DO at root level
            this.$emit('created', orderData);

            // Pop success modal
            const modal = this.$root.$refs.modal;
            if (modal) {
                modal.show({
                    title: '🎉 Pemesanan Berhasil',
                    body: `Nomor DO Anda adalah ${doId}. Pemesanan atas nama ${this.form.nama} telah berhasil dibuat dan siap untuk dilacak!`,
                    confirmText: 'Lacak Pengiriman',
                    cancelText: 'Tutup',
                    onConfirm: () => {
                        // The parent handler will change active tab, no action needed here
                    }
                });
            }

            this.resetForm();
        }
    },
    filters: {
        formatCurrency(val) {
            if (val === undefined || val === null) return 'Rp 0';
            return 'Rp ' + Number(val).toLocaleString('id-ID');
        },
        formatIndonesiaDate(val) {
            if (!val) return '';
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
