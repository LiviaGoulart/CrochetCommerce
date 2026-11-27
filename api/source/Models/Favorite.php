<?php

namespace Source\Models;

use Source\Core\Connect;
use PDO;
use Throwable;

class Favorite
{
    private ?string $errorMessage = null;

    public function getErrorMessage(): ?string
    {
        return $this->errorMessage;
    }

    public function selectByClient(int $clientId): array
    {
        try {
            $query = "SELECT
                        p.id,
                        p.name,
                        p.price,
                        p.photo,
                        p.bio,
                        p.stock,
                        p.category_id AS categoryId,
                        u.store_name AS storeName
                      FROM favorites f
                      INNER JOIN products p
                        ON p.id = f.products_id
                      LEFT JOIN users u
                        ON u.id = p.users_id
                      WHERE f.users_id = :client_id
                      ORDER BY f.created_at DESC";

            $stmt = Connect::getInstance()->prepare($query);

            $stmt->execute([
                ":client_id" => $clientId
            ]);

            return $stmt->fetchAll(PDO::FETCH_ASSOC);

        } catch (Throwable $e) {
            $this->errorMessage = $e->getMessage();
            return [];
        }
    }

    public function add(int $clientId, int $productId): bool
    {
        try {
            $db = Connect::getInstance();

            $stmt = $db->prepare(
                "SELECT id FROM products
                 WHERE id = :product_id AND active = 1"
            );

            $stmt->execute([
                ":product_id" => $productId
            ]);

            if (!$stmt->fetch(PDO::FETCH_ASSOC)) {
                $this->errorMessage = "Produto não encontrado ou indisponível.";
                return false;
            }

            $stmt = $db->prepare(
                "INSERT IGNORE INTO favorites (users_id, products_id)
                 VALUES (:client_id, :product_id)"
            );

            return $stmt->execute([
                ":client_id" => $clientId,
                ":product_id" => $productId
            ]);

        } catch (Throwable $e) {
            $this->errorMessage = $e->getMessage();
            return false;
        }
    }

    public function remove(int $clientId, int $productId): bool
    {
        try {
            $stmt = Connect::getInstance()->prepare(
                "DELETE FROM favorites
                 WHERE users_id = :client_id
                   AND products_id = :product_id"
            );

            return $stmt->execute([
                ":client_id" => $clientId,
                ":product_id" => $productId
            ]);

        } catch (Throwable $e) {
            $this->errorMessage = $e->getMessage();
            return false;
        }
    }
}
