const ApiService = {
    async getStockData() {
        const res = await fetch('./data/dataBahanAjar.json');
        return res.json();
    }
};

export default ApiService;
