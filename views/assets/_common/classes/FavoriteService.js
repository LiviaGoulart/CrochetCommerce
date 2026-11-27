import HttpClientBase from "./HttpClientBase.js";

export default class FavoriteService extends HttpClientBase {

    constructor() {
        super();

        const user = JSON.parse(localStorage.getItem("user") || "null");

        if (user && user.token) {
            this.setAuthToken(user.token);
        }
    }

    async list() {
        return await this.get("/favorites/list");
    }

    async add(productId) {
        return await this.post("/favorites/add", {
            product_id: productId
        });
    }

    async remove(productId) {
        return await this.delete(`/favorites/remove/${productId}`);
    }
}