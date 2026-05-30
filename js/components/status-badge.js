/**
 * Component: <status-badge>
 * Displays status badge based on current qty and safety stock, with interactive HTML tooltip on hover.
 */
Vue.component('status-badge', {
    template: '#tpl-badge',
    props: {
        qty: {
            type: Number,
            required: true
        },
        safety: {
            type: Number,
            required: true
        },
        catatan: {
            type: String,
            default: ''
        }
    },
    computed: {
        status() {
            if (this.qty <= 0) {
                return 'kosong';
            } else if (this.qty < this.safety) {
                return 'menipis';
            } else {
                return 'aman';
            }
        },
        badgeClass() {
            return `badge-${this.status}`;
        },
        badgeIcon() {
            switch (this.status) {
                case 'kosong':
                    return '🔴';
                case 'menipis':
                    return '🟠';
                case 'aman':
                default:
                    return '🟢';
            }
        },
        badgeText() {
            switch (this.status) {
                case 'kosong':
                    return 'Kosong';
                case 'menipis':
                    return 'Menipis';
                case 'aman':
                default:
                    return 'Aman';
            }
        }
    }
});
