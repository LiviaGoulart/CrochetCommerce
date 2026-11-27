<?php

namespace Source\Controller;

use Source\Models\Favorite;

class Favorites extends Api
{
    public function list(): void
    {
        if (!$this->authToken(1)) {
            $this->call(401, "error", "Faça login como cliente.", "error")->back();
            return;
        }

        $favorite = new Favorite();
        $result = $favorite->selectByClient($this->userAuthId);

        if ($favorite->getErrorMessage() !== null) {
            $this->call(
                500,
                "error",
                "Erro ao consultar favoritos: " . $favorite->getErrorMessage(),
                "error"
            )->back();
            return;
        }

        $this->call(
            200,
            "success",
            "Favoritos encontrados.",
            "success"
        )->back($result);
    }

    public function add(): void
    {
        if (!$this->authToken(1)) {
            $this->call(401, "error", "Faça login como cliente.", "error")->back();
            return;
        }

        $data = json_decode(file_get_contents("php://input"), true) ?? [];
        $productId = (int) ($data["product_id"] ?? 0);

        if ($productId <= 0) {
            $this->call(400, "error", "Produto inválido.", "error")->back();
            return;
        }

        $favorite = new Favorite();

        if (!$favorite->add($this->userAuthId, $productId)) {
            $this->call(
                400,
                "error",
                $favorite->getErrorMessage() ?? "Não foi possível favoritar.",
                "error"
            )->back();
            return;
        }

        $this->call(201, "success", "Produto adicionado aos favoritos!", "success")->back();
    }

    public function remove(array $data): void
    {
        if (!$this->authToken(1)) {
            $this->call(401, "error", "Faça login como cliente.", "error")->back();
            return;
        }

        $productId = (int) ($data["product_id"] ?? 0);

        if ($productId <= 0) {
            $this->call(400, "error", "Produto inválido.", "error")->back();
            return;
        }

        $favorite = new Favorite();

        if (!$favorite->remove($this->userAuthId, $productId)) {
            $this->call(
                400,
                "error",
                $favorite->getErrorMessage() ?? "Não foi possível remover o favorito.",
                "error"
            )->back();
            return;
        }

        $this->call(200, "success", "Produto removido dos favoritos!", "success")->back();
    }
}
