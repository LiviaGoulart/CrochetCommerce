
import Users from "../../_common/classes/Users.js";
import OrderService from "../../_common/classes/OrderService.js";
import FavoriteService from "../../_common/classes/FavoriteService.js";

const orderService = new OrderService();
const favoriteService = new FavoriteService();
const ordersList = document.querySelector("#orders-list");
const favoritesGrid = document.querySelector(".favorites-grid");

const users = new Users();

const menuButtons = document.querySelectorAll(".menu-button");
const profile = document.querySelector("#profile");
const orders = document.querySelector("#orders");
const ordersTab = document.querySelector("#orders-tab");
const logoButton = document.querySelector(".logo-button");

const tabButtons = document.querySelectorAll(".tab-button");
const favoritesContent = document.querySelector(".favorites-content");
const ordersContent = document.querySelector(".orders-content");
const dataContent = document.querySelector(".data-content");

const paginaInicial = document.querySelector(".paginaInicial");

const accountForm = document.querySelector("#account-form");
const editProfileButton = document.querySelector(".edit-profile-button");
const cancelButton = document.querySelector(".cancel-button");
const deleteButton = document.querySelector(".delete-account-button");

const photoInput = document.querySelector("#photo-input");
const cameraButton = document.querySelector("#camera-button");
const profilePhoto = document.querySelector("#profile-photo");
const headerProfilePhoto = document.querySelector("#header-profile-photo");
const savePhotoButton = document.querySelector("#btn-save-photo");

const user = JSON.parse(localStorage.getItem("user")) || {};

function formatOrderPrice(value) {
    return Number(value).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

function formatOrderDate(date) {
    if (!date) return "Data não informada";

    const parsed = new Date(date.replace(" ", "T"));

    if (isNaN(parsed.getTime())) return date;

    return parsed.toLocaleDateString("pt-BR");
}

function getPhotoUrl(photo, defaultImage = "assets/images/default-profile.svg") {
    if (!photo) return defaultImage;

    if (photo.startsWith("http")) return photo;

    return "http://localhost/crochet/" + photo.replace(/^\/+/, "");
}

// PEDIDOS

function createClientOrder(order) {
    const card = document.createElement("article");
    card.className = "customer-order-card";

    const header = document.createElement("section");
    header.className = "customer-order-header";

    const title = document.createElement("h3");
    title.textContent = "Pedido";

    const status = document.createElement("span");
    status.className = "customer-order-status";
    status.textContent = order.status || "Pendente";

    header.append(title, status);

    const date = document.createElement("p");
    date.className = "customer-order-date";
    date.textContent = "Realizado em " + formatOrderDate(order.date_order);

    const seller = document.createElement("p");
    seller.className = "customer-order-seller";
    seller.textContent = "Loja: " + (order.vendedora_nome || "Crocheteira");

    const products = document.createElement("section");
    products.className = "customer-order-products";

    (order.items || []).forEach(item => {
        const product = document.createElement("article");
        product.className = "customer-order-product";

        const image = document.createElement("img");
        image.src = getPhotoUrl(
            item.produto_foto,
            "assets/images/default-product.svg"
        );
        image.alt = item.produto_nome || "Produto";

        const info = document.createElement("section");

        const name = document.createElement("h4");
        name.textContent = item.produto_nome || "Produto";

        const quantity = document.createElement("p");
        quantity.textContent = `Quantidade: ${item.quantidade}`;

        const price = document.createElement("p");
        price.textContent = formatOrderPrice(item.price);

        info.append(name, quantity, price);
        product.append(image, info);
        products.append(product);
    });

    const total = document.createElement("p");
    total.className = "customer-order-total";
    total.textContent = "Total: " + formatOrderPrice(order.total_price);

    card.append(header, date, seller, products, total);

    return card;
}

async function loadClientOrders() {
    if (!ordersList) return;

    if (!user.token) {
        ordersList.textContent = "Faça login para visualizar seus pedidos.";
        return;
    }

    try {
        orderService.setAuthToken(user.token);

        const response = await orderService.listClient();

        if (response.code !== 200) {
            throw new Error(response.message || "Erro ao carregar pedidos.");
        }

        const clientOrders = response.data || [];

        ordersList.innerHTML = "";

        const ordersCount = document.querySelector("#orders-count");

        if (ordersCount) {
            ordersCount.textContent = clientOrders.length;
        }

        if (clientOrders.length === 0) {
            ordersList.textContent = "Você ainda não realizou nenhum pedido.";
            return;
        }

        clientOrders.forEach(order => {
            ordersList.append(createClientOrder(order));
        });

    } catch (error) {
        console.error("Erro ao carregar pedidos do cliente:", error);
        ordersList.textContent = "Não foi possível carregar seus pedidos.";
    }
}

// FAVORITOS

function updateFavoritesCount(quantity) {
    const favoritesCount = document.querySelector("#favorites-count");

    if (favoritesCount) {
        favoritesCount.textContent = quantity;
    }
}

function createFavoriteCard(product) {
    const card = document.createElement("article");
    card.className = "favorite-card";

    const image = document.createElement("img");
    image.src = getPhotoUrl(
        product.photo,
        "assets/images/default-product.svg"
    );
    image.alt = product.name || "Produto";

    const favoriteButton = document.createElement("button");
    favoriteButton.type = "button";
    favoriteButton.className = "favorite-button";
    favoriteButton.textContent = "♥";
    favoriteButton.setAttribute("aria-label", "Remover dos favoritos");

    favoriteButton.addEventListener("click", async () => {
        favoriteButton.disabled = true;

        try {
            favoriteService.setAuthToken(user.token);

            const response = await favoriteService.remove(Number(product.id));

            if (response.code && response.code >= 400) {
                throw new Error(response.message || "Não foi possível remover o favorito.");
            }

            card.remove();

            const remainingFavorites =
                favoritesGrid.querySelectorAll(".favorite-card").length;

            updateFavoritesCount(remainingFavorites);

            if (remainingFavorites === 0) {
                favoritesGrid.textContent = "Você ainda não possui produtos favoritos.";
            }

        } catch (error) {
            console.error("Erro ao remover favorito:", error);
            alert(error.message || "Não foi possível remover o favorito.");
            favoriteButton.disabled = false;
        }
    });

    const info = document.createElement("section");
    info.className = "favorite-info";

    const name = document.createElement("h3");
    name.textContent = product.name || "Produto";

    const store = document.createElement("p");
    store.textContent = product.storeName || "Ateliê";

    const price = document.createElement("p");
    price.textContent = formatOrderPrice(product.price);

    info.append(name, store, price);
    card.append(image, favoriteButton, info);

    return card;
}

async function loadFavorites() {
    if (!favoritesGrid) return;

    if (!user.token) {
        favoritesGrid.textContent = "Faça login para visualizar seus favoritos.";
        updateFavoritesCount(0);
        return;
    }

    try {
        favoriteService.setAuthToken(user.token);

        const response = await favoriteService.list();

        if (response.code && response.code >= 400) {
            throw new Error(response.message || "Erro ao carregar favoritos.");
        }

        const favorites = response.data || [];

        favoritesGrid.innerHTML = "";
        updateFavoritesCount(favorites.length);

        if (favorites.length === 0) {
            favoritesGrid.textContent = "Você ainda não possui produtos favoritos.";
            return;
        }

        favorites.forEach(product => {
            favoritesGrid.append(createFavoriteCard(product));
        });

    } catch (error) {
        console.error("Erro ao carregar favoritos:", error);
        favoritesGrid.textContent = "Não foi possível carregar seus favoritos.";
    }
}

// LOGO

if (logoButton) {
    logoButton.addEventListener("click", () => {
        window.location.href = "home.html";
    });
}

// MENU LATERAL

menuButtons.forEach((button, index) => {
    button.addEventListener("click", () => {
        menuButtons.forEach(item => {
            item.classList.remove("active-menu");
        });

        button.classList.add("active-menu");

        if (index === 0 && profile) {
            profile.classList.add("active-menu");
        }

        if (index === 1 && ordersTab) {
            ordersTab.click();
        }
    });
});

// PEDIDOS

if (orders && ordersTab) {
    orders.addEventListener("click", () => {
        ordersTab.click();
    });
}

// ABAS

tabButtons.forEach((button, index) => {
    button.addEventListener("click", () => {
        tabButtons.forEach(item => {
            item.classList.remove("active-tab");
        });

        button.classList.add("active-tab");

        favoritesContent.classList.remove("active-content");
        ordersContent.classList.remove("active-content");
        dataContent.classList.remove("active-content");

        if (index === 0) {
            ordersContent.classList.add("active-content");
            loadClientOrders();
        }

        if (index === 1) {
            favoritesContent.classList.add("active-content");
            loadFavorites();
        }

        if (index === 2) {
            dataContent.classList.add("active-content");
        }
    });
});

// PÁGINA INICIAL

if (paginaInicial) {
    paginaInicial.addEventListener("click", () => {
        window.location.href = "home.html";
    });
}

// DADOS DO USUÁRIO

if (user && user.id) {
    document.querySelector("#user-name").textContent = user.name || "";
    document.querySelector("#profile-name").textContent = user.name || "";

    document.querySelector("#name").value = user.name || "";
    document.querySelector("#email").value = user.email || "";
    document.querySelector("#city").value = user.address || "";
    document.querySelector("#bio").value = user.bio || "";

    document.querySelector(".bio").textContent = user.bio || "";
    document.querySelector(".city").textContent = user.address || "";

    profilePhoto.src = getPhotoUrl(user.photo);
    headerProfilePhoto.src = getPhotoUrl(user.photo);
}

// SELECIONAR FOTO

if (cameraButton && photoInput) {
    cameraButton.addEventListener("click", () => {
        photoInput.click();
    });
}

// MOSTRAR PRÉVIA

let selectedPhoto = null;

if (photoInput) {
    photoInput.addEventListener("change", () => {
        const file = photoInput.files[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            alert("Selecione um arquivo de imagem.");
            return;
        }

        selectedPhoto = file;

        profilePhoto.src = URL.createObjectURL(file);
        savePhotoButton.hidden = false;
    });
}

// SALVAR FOTO

if (savePhotoButton) {
    savePhotoButton.addEventListener("click", async () => {
        if (!selectedPhoto) {
            alert("Selecione uma foto primeiro.");
            return;
        }

        if (!user.token) {
            alert("Faça login novamente.");
            return;
        }

        try {
            users.setAuthToken(user.token);

            const response = await users.uploadPhotoClient(selectedPhoto);

            console.log("Resposta do upload:", response);

            const photo =
                response.data?.photo ||
                response.data?.photoUrl ||
                response.photo ||
                response.photoUrl;

            if (!photo) {
                console.error("A API não retornou o caminho da foto.");
                alert("A foto foi enviada, mas a API não retornou seu endereço.");
                return;
            }

            user.photo = photo;

            localStorage.setItem("user", JSON.stringify(user));

            profilePhoto.src = getPhotoUrl(photo);
            headerProfilePhoto.src = getPhotoUrl(photo);

            selectedPhoto = null;
            photoInput.value = "";
            savePhotoButton.hidden = true;

            alert("Foto de perfil atualizada com sucesso!");

        } catch (error) {
            console.error("Erro ao salvar foto:", error);
            alert("Não foi possível salvar a foto.");
        }
    });
}

// EDITAR PERFIL

if (editProfileButton) {
    editProfileButton.addEventListener("click", () => {
        dataContent.classList.add("active-content");

        tabButtons.forEach(button => {
            button.classList.remove("active-tab");
        });

        tabButtons[2].classList.add("active-tab");
    });
}

// ATUALIZAR DADOS

if (accountForm) {
    accountForm.addEventListener("submit", async event => {
        event.preventDefault();

        if (!user.id) {
            alert("Usuário não encontrado. Faça login novamente.");
            return;
        }

        const name = document.querySelector("#name").value.trim();
        const email = document.querySelector("#email").value.trim();
        const address = document.querySelector("#city").value.trim();
        const bio = document.querySelector("#bio").value.trim();
        const password = document.querySelector("#password").value;

        if (!name || !email) {
            alert("Nome e e-mail são obrigatórios.");
            return;
        }

        const data = { name, email, address, bio };

        if (password) {
            data.password = password;
        }

        try {
            users.setAuthToken(user.token);

            const response = await users.updateClient(data);

            console.log("Resposta da atualização:", response);

            user.name = name;
            user.email = email;
            user.address = address;
            user.bio = bio;

            localStorage.setItem("user", JSON.stringify(user));

            document.querySelector("#user-name").textContent = name;
            document.querySelector("#profile-name").textContent = name;
            document.querySelector(".bio").textContent = bio;
            document.querySelector(".city").textContent = address;
            document.querySelector("#password").value = "";

            alert("Dados atualizados com sucesso!");

        } catch (error) {
            console.error("Erro ao atualizar perfil:", error);
            alert("Não foi possível atualizar seus dados.");
        }
    });
}

// CANCELAR

if (cancelButton) {
    cancelButton.addEventListener("click", () => {
        document.querySelector("#name").value = user.name || "";
        document.querySelector("#email").value = user.email || "";
        document.querySelector("#city").value = user.address || "";
        document.querySelector("#bio").value = user.bio || "";
        document.querySelector("#password").value = "";
    });
}

// EXCLUIR CONTA

if (deleteButton) {
    deleteButton.addEventListener("click", async () => {
        const confirmation = confirm(
            "Tem certeza que deseja excluir sua conta? Essa ação não pode ser desfeita."
        );

        if (!confirmation) return;

        if (!user.token) {
            alert("Faça login novamente.");
            return;
        }

        try {
            users.setAuthToken(user.token);

            const response = await users.deleteClient();

            console.log("Resposta da exclusão:", response);

            if (response.code === 200) {
                localStorage.removeItem("user");
                alert("Conta excluída com sucesso!");
                window.location.href = "login.html";
            } else {
                alert(response.message || "Não foi possível excluir sua conta.");
            }

        } catch (error) {
            console.error("Erro ao excluir conta:", error);
            alert("Não foi possível excluir sua conta.");
        }
    });
}

// INICIALIZAÇÃO

loadClientOrders();
loadFavorites();
