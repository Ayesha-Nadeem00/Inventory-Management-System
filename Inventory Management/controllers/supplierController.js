const db = require("../db");

// Create Supplier
const createSupplier = async (req, res) => {
    try {
        const { name, email, phone, address } = req.body;

        if (!name) {
            return res.status(400).json({
                message: "Supplier name is required"
            });
        }

        const result = await db.query(
            `INSERT INTO suppliers (name, email, phone, address)
             VALUES ($1, $2, $3, $4)
             RETURNING *`,
            [name, email, phone, address]
        );

        res.status(201).json({
            message: "Supplier created successfully",
            supplier: result.rows[0]
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: "Server error"
        });
    }
};


// Get All Suppliers
const getSuppliers = async (req, res) => {
    try {
        const result = await db.query(
            "SELECT * FROM suppliers ORDER BY id ASC"
        );

        res.status(200).json({
            suppliers: result.rows
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: "Server error"
        });
    }
};


// Get Single Supplier
const getSupplierById = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await db.query(
            "SELECT * FROM suppliers WHERE id = $1",
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Supplier not found"
            });
        }

        res.status(200).json({
            supplier: result.rows[0]
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: "Server error"
        });
    }
};


// Update Supplier
const updateSupplier = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, email, phone, address } = req.body;

        if (!name) {
            return res.status(400).json({
                message: "Supplier name is required"
            });
        }

        const result = await db.query(
            `UPDATE suppliers
             SET name = $1,
                 email = $2,
                 phone = $3,
                 address = $4
             WHERE id = $5
             RETURNING *`,
            [name, email, phone, address, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Supplier not found"
            });
        }

        res.status(200).json({
            message: "Supplier updated successfully",
            supplier: result.rows[0]
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: "Server error"
        });
    }
};


// Delete Supplier
const deleteSupplier = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await db.query(
            "DELETE FROM suppliers WHERE id = $1 RETURNING *",
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Supplier not found"
            });
        }

        res.status(200).json({
            message: "Supplier deleted successfully"
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: "Server error"
        });
    }
};


module.exports = {
    createSupplier,
    getSuppliers,
    getSupplierById,
    updateSupplier,
    deleteSupplier
};