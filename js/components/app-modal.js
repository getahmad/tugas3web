/**
 * Component: <app-modal>
 * A reusable modal window used for alerts and confirmations.
 * Triggered programmatically via ref: this.$refs.modal.show({ ... })
 */
Vue.component('app-modal', {
    template: '#tpl-modal',
    data() {
        return {
            visible: false,
            title: 'Informasi',
            body: '',
            confirmText: 'Ya',
            cancelText: 'Batal',
            confirmClass: 'btn-primary',
            onConfirm: null,
            onCancel: null
        };
    },
    methods: {
        /**
         * Opens the modal dialog with the given options
         * @param {Object} options Configuration options
         */
        show(options = {}) {
            this.title = options.title || 'Informasi';
            this.body = options.body || '';
            this.confirmText = options.confirmText || 'Ya';
            this.cancelText = options.cancelText || 'Batal';
            this.confirmClass = options.confirmClass || 'btn-primary';
            this.onConfirm = options.onConfirm || null;
            this.onCancel = options.onCancel || null;
            this.visible = true;
        },
        /**
         * Closes the modal
         */
        hide() {
            this.visible = false;
        },
        /**
         * Triggered when confirming the modal action
         */
        confirm() {
            if (typeof this.onConfirm === 'function') {
                this.onConfirm();
            }
            this.hide();
        },
        /**
         * Triggered when cancelling or closing the modal
         */
        close() {
            if (typeof this.onCancel === 'function') {
                this.onCancel();
            }
            this.hide();
        }
    }
});
