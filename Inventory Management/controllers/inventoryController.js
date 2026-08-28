const db = require("../db");


// Update Stock
const updateStock = async (req, res) => {
    const client = await db.connect();

    try {
        const { productId } = req.params;
        const { quantity, type, reason } = req.body;

        // Check required fields
        if (quantity === undefined || !type) {
            client.release();

            return res.status(400).json({
                message: "Quantity and type are required"
            });
        }

        // Quantity must be greater than zero
        if (quantity <= 0) {
            client.release();

            return res.status(400).json({
                message: "Quantity must be greater than zero"
            });
        }

        // Type must be IN or OUT
        if (type !== "IN" && type !== "OUT") {
            client.release();

            return res.status(400).json({
                message: "Type must be IN or OUT"
            });
        }


        // Start transaction
        await client.query("BEGIN");


        // Get current product
        const productResult = await client.query(
            "SELECT * FROM products WHERE id = $1 FOR UPDATE",
            [productId]
        );

        if (productResult.rows.length === 0) {
            await client.query("ROLLBACK");
            client.release();

            return res.status(404).json({
                message: "Product not found"
            });
        }


        const product = productResult.rows[0];

        const oldQuantity = product.quantity;

        let newQuantity;


        // Stock IN
        if (type === "IN") {
            newQuantity = oldQuantity + quantity;
        }


        // Stock OUT
        if (type === "OUT") {

            if (quantity > oldQuantity) {
                await client.query("ROLLBACK");
                client.release();

                return res.status(400).json({
                    message: "Not enough stock available"
                });
            }

            newQuantity = oldQuantity - quantity;
        }


        // Update product quantity
        await client.query(
            `UPDATE products
             SET quantity = $1,
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $2`,
            [newQuantity, productId]
        );


        // Change quantity for history
        let changeQuantity = quantity;

        if (type === "OUT") {
            changeQuantity = -quantity;
        }


        // Save inventory history
        await client.query(
            `INSERT INTO inventory_history
             (product_id, old_quantity, change_quantity, new_quantity, type, reason)
             VALUES ($1, $2, $3, $4, $5, $6)`,
            [
                productId,
                oldQuantity,
                changeQuantity,
                newQuantity,
                type,
                reason
            ]
        );


        // Complete transaction
        await client.query("COMMIT");

        client.release();


        res.status(200).json({
            message: "Stock updated successfully",
            product_id: productId,
            old_quantity: oldQuantity,
            change_quantity: changeQuantity,
            new_quantity: newQuantity,
            type: type
        });

    } catch (error) {

        // Rollback if error occurs
        await client.query("ROLLBACK");

        client.release();

        console.log(error);

        res.status(500).json({
            message: "Stock update failed"
        });
    }
};



// Get Inventory History
const getInventoryHistory = async (req, res) => {
    try {
        const { productId } = req.params;

        const result = await db.query(
            `SELECT
                inventory_history.id,
                inventory_history.product_id,
                products.name AS product_name,
                inventory_history.old_quantity,
                inventory_history.change_quantity,
                inventory_history.new_quantity,
                inventory_history.type,
                inventory_history.reason,
                inventory_history.created_at
             FROM inventory_history
             JOIN products
                ON inventory_history.product_id = products.id
             WHERE inventory_history.product_id = $1
             ORDER BY inventory_history.id DESC`,
            [productId]
        );

        res.status(200).json({
            history: result.rows
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: "Server error"
        });
    }
};

// Get All Inventory History
const getAllInventoryHistory = async (req, res) => {

    try {

        const result = await db.query(
            `SELECT
                inventory_history.id,
                inventory_history.product_id,
                products.name AS product_name,
                inventory_history.old_quantity,
                inventory_history.change_quantity,
                inventory_history.new_quantity,
                inventory_history.type,
                inventory_history.reason,
                inventory_history.created_at

             FROM inventory_history

             JOIN products
                ON inventory_history.product_id = products.id

             ORDER BY inventory_history.id DESC`
        );


        res.status(200).json({
            history: result.rows
        });


    } catch (error) {

        console.log(error);

        res.status(500).json({
            message: "Server error"
        });
    }
};


module.exports = {
    updateStock,
    getInventoryHistory,
    getAllInventoryHistory
};