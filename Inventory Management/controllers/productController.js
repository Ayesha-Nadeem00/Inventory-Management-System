const db = require("../db");


// Create Product
const createProduct = async (req, res) => {
    try {
        const {
            name,
            sku,
            price,
            quantity,
            category_id,
            supplier_id
        } = req.body;

        if (!name || !sku || price === undefined || quantity === undefined) {
            return res.status(400).json({
                message: "Name, SKU, price and quantity are required"
            });
        }
if (price < 0 || quantity < 0) {
    return res.status(400).json({
        message: "Price and quantity cannot be negative"
    });
}



        const result = await db.query(
            `INSERT INTO products
            (name, sku, price, quantity, category_id, supplier_id)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *`,
            [
                name,
                sku,
                price,
                quantity,
                category_id,
                supplier_id
            ]
        );

        res.status(201).json({
            message: "Product created successfully",
            product: result.rows[0]
        });

    } catch (error) {
        console.log(error);

        if (error.code === "23505") {
            return res.status(400).json({
                message: "SKU already exists"
            });
        }

        if (error.code === "23503") {
            return res.status(400).json({
                message: "Category or supplier does not exist"
            });
        }

        res.status(500).json({
            message: "Server error"
        });
    }
};


// Get All Products
// Get Products with Pagination, Search, Sorting and Filtering
const getProducts = async (req, res) => {
    try {

        // Pagination
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;

        const offset = (page - 1) * limit;


        // Search
        const search = req.query.search || "";


        // Filters
        const category_id = req.query.category_id;
        const supplier_id = req.query.supplier_id;


        // Sorting
        const allowedSortColumns = [
            "id",
            "name",
            "price",
            "quantity",
            "created_at"
        ];

        const sort = allowedSortColumns.includes(req.query.sort)
            ? req.query.sort
            : "id";


        const order =
            req.query.order &&
            req.query.order.toLowerCase() === "desc"
                ? "DESC"
                : "ASC";


        // Conditions
        let conditions = [];
        let values = [];
        let valueNumber = 1;


        // Search condition
        if (search) {

            conditions.push(`
                (
                    products.name ILIKE $${valueNumber}
                    OR products.sku ILIKE $${valueNumber}
                )
            `);

            values.push(`%${search}%`);

            valueNumber++;
        }


        // Category filter
        if (category_id) {

            conditions.push(
                `products.category_id = $${valueNumber}`
            );

            values.push(category_id);

            valueNumber++;
        }


        // Supplier filter
        if (supplier_id) {

            conditions.push(
                `products.supplier_id = $${valueNumber}`
            );

            values.push(supplier_id);

            valueNumber++;
        }


        // WHERE clause
        let whereClause = "";

        if (conditions.length > 0) {
            whereClause = "WHERE " + conditions.join(" AND ");
        }


        // Count total products
        const countResult = await db.query(
            `SELECT COUNT(*)
             FROM products
             ${whereClause}`,
            values
        );

        const totalProducts = parseInt(
            countResult.rows[0].count
        );


        // Get products
        const result = await db.query(
            `SELECT
                products.id,
                products.name,
                products.sku,
                products.price,
                products.quantity,
                products.image_url,
                products.created_at,
                products.updated_at,
                categories.name AS category_name,
                suppliers.name AS supplier_name

             FROM products

             LEFT JOIN categories
                ON products.category_id = categories.id

             LEFT JOIN suppliers
                ON products.supplier_id = suppliers.id

             ${whereClause}

             ORDER BY products.${sort} ${order}

             LIMIT $${valueNumber}
             OFFSET $${valueNumber + 1}`,
            [
                ...values,
                limit,
                offset
            ]
        );


        const totalPages = Math.ceil(
            totalProducts / limit
        );


        res.status(200).json({

            page: page,

            limit: limit,

            totalProducts: totalProducts,

            totalPages: totalPages,

            products: result.rows
        });


    } catch (error) {

        console.log(error);

        res.status(500).json({
            message: "Server error"
        });
    }
};


// Get Single Product
const getProductById = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await db.query(
            `SELECT
                products.id,
                products.name,
                products.sku,
                products.price,
                products.quantity,
                products.image_url,
                products.created_at,
                products.updated_at,
                categories.name AS category_name,
                suppliers.name AS supplier_name
            FROM products
            LEFT JOIN categories
                ON products.category_id = categories.id
            LEFT JOIN suppliers
                ON products.supplier_id = suppliers.id
            WHERE products.id = $1`,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.status(200).json({
            product: result.rows[0]
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: "Server error"
        });
    }
};


// Update Product
const updateProduct = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            name,
            sku,
            price,
            quantity,
            category_id,
            supplier_id
        } = req.body;

        if (!name || !sku || price === undefined || quantity === undefined) {
            return res.status(400).json({
                message: "Name, SKU, price and quantity are required"
            });
        }

        if (price < 0 || quantity < 0) {
    return res.status(400).json({
        message: "Price and quantity cannot be negative"
    });
}

        const result = await db.query(
            `UPDATE products
            SET
                name = $1,
                sku = $2,
                price = $3,
                quantity = $4,
                category_id = $5,
                supplier_id = $6,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = $7
            RETURNING *`,
            [
                name,
                sku,
                price,
                quantity,
                category_id,
                supplier_id,
                id
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.status(200).json({
            message: "Product updated successfully",
            product: result.rows[0]
        });

    } catch (error) {
        console.log(error);

        if (error.code === "23505") {
            return res.status(400).json({
                message: "SKU already exists"
            });
        }

        if (error.code === "23503") {
            return res.status(400).json({
                message: "Category or supplier does not exist"
            });
        }

        res.status(500).json({
            message: "Server error"
        });
    }
};


// Delete Product
const deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await db.query(
            "DELETE FROM products WHERE id = $1 RETURNING *",
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.status(200).json({
            message: "Product deleted successfully"
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: "Server error"
        });
    }
};

// Upload Product Image
const uploadProductImage = async (req, res) => {
    try {

        const { id } = req.params;

        // Check product
        const productResult = await db.query(
            "SELECT * FROM products WHERE id = $1",
            [id]
        );

        if (productResult.rows.length === 0) {
            return res.status(404).json({
                message: "Product not found"
            });
        }


        // Check image
        if (!req.file) {
            return res.status(400).json({
                message: "Please upload an image"
            });
        }


        const imageUrl = `/uploads/${req.file.filename}`;


        // Save image path
        const result = await db.query(
            `UPDATE products
             SET image_url = $1,
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $2
             RETURNING *`,
            [imageUrl, id]
        );


        res.status(200).json({
            message: "Product image uploaded successfully",
            product: result.rows[0]
        });

    } catch (error) {

        console.log(error);

        res.status(500).json({
            message: "Image upload failed"
        });
    }
};


module.exports = {
    createProduct,
    getProducts,
    getProductById,
    updateProduct,
    deleteProduct,
    uploadProductImage
};