// js/components/tracking-do.js
export default {
    name: "TrackingDo",
    template: "#tpl-tracking-do",

    props: {
        raw: { type: Array, default: () => [] },
        pengirimanList: { type: Array, default: () => [] },
        paketList: { type: Array, default: () => [] }
    },

    emits: ["create-do", "update-do"],

    data() {
        return {
            search: "",
            result: null,

            showCreate: false,
            formError: "",
            doForm: this.emptyForm(),

            showProgress: false,
            progressText: "",
            targetDo: null
        };
    },

    computed: {
        // list tracking dengan format rapi
        trackingList() {
            return this.raw.map(obj => {
                const key = Object.keys(obj)[0];
                return { doNo: key, ...obj[key] };
            });
        },

        selectedPackage() {
            return this.paketList.find(p => p.kode === this.doForm.paket) || null;
        }
    },

    methods: {
        emptyForm() {
            return {
                doNo: "",
                nim: "",
                nama: "",
                ekspedisi: "",
                paket: "",
                tanggalKirim: "",
                total: 0,
                status: "Dalam Perjalanan",
                perjalanan: []
            };
        },

        /* ---------------------------------------------------------
            SEARCH
        ---------------------------------------------------------*/
        searchDo() {
            const q = this.search.trim();
            if (!q) return;

            let found = this.trackingList.find(
                d => d.doNo === q || d.nim === q
            );

            this.result = found || null;
        },

        resetSearch() {
            this.search = "";
            this.result = null;
        },

        /* ---------------------------------------------------------
            CREATE DO
        ---------------------------------------------------------*/
        openCreateDO() {
            this.showCreate = true;
            this.formError = "";

            this.doForm = this.emptyForm();

            // generate nomor DO
            const year = new Date().getFullYear();
            const prefix = `DO${year}-`;

            const existing = this.trackingList
                .filter(d => d.doNo.startsWith(prefix))
                .map(d => Number(d.doNo.split("-")[1]));

            const seq = existing.length > 0 ? Math.max(...existing) + 1 : 1;
            this.doForm.doNo =
                prefix + String(seq).padStart(3, "0");

            // tanggal default: hari ini
            this.doForm.tanggalKirim = this.formatTanggalBaru(new Date());
        },

        closeCreate() {
            this.showCreate = false;
        },

        submitCreate() {
            if (!this.doForm.nim || !this.doForm.nama || !this.doForm.paket) {
                this.formError = "NIM, Nama, dan Paket wajib diisi!";
                return;
            }

            const sel = this.selectedPackage;
            if (sel) this.doForm.total = sel.harga;

            const finalData = JSON.parse(JSON.stringify(this.doForm));

            this.$emit("create-do", finalData);

            this.closeCreate();
        },

        paketTitle(kode) {
            const p = this.paketList.find(x => x.kode === kode);
            return p ? p.nama : kode;
        },

        /* ---------------------------------------------------------
            FORMAT / UTIL
        ---------------------------------------------------------*/
        formatRupiah(v) {
            return "Rp " + Number(v).toLocaleString("id-ID");
        },

        formatTanggalBaru(d) {
            const bulan = [
                "Januari","Februari","Maret","April","Mei","Juni",
                "Juli","Agustus","September","Oktober","November","Desember"
            ];
            return `${d.getDate()} ${bulan[d.getMonth()]} ${d.getFullYear()}`;
        },

        /* ---------------------------------------------------------
            ADD PROGRESS
        ---------------------------------------------------------*/
        openAddProgress(data) {
            this.targetDo = data;
            this.progressText = "";
            this.showProgress = true;
        },

        closeProgress() {
            this.showProgress = false;
        },

        submitProgress() {
            if (!this.progressText) return;

            const now = new Date();
            const waktu =
                `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,"0")}-${String(now.getDate()).padStart(2,"0")} `
                + `${String(now.getHours()).padStart(2,"0")}:${String(now.getMinutes()).padStart(2,"0")}:${String(now.getSeconds()).padStart(2,"0")}`;

            const update = JSON.parse(JSON.stringify(this.targetDo));

            update.perjalanan.push({
                waktu,
                keterangan: this.progressText
            });

            this.$emit("update-do", update);

            this.closeProgress();
        }
    }
};
