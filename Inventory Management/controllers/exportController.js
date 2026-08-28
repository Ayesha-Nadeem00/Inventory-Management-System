const db = require("../db");
const { Parser } = require("json2csv");


// Export Products to CSV
const exportProductsCSV = async (req, res) => {

    try {

        const result = await db.query(
            `SELECT
                products.id,
                products.name,
                products.sku,
                products.price,
                products.quantity,
                categories.name AS category,
                suppliers.name AS supplier,
                products.created_at

             FROM products

             LEFT JOIN categories
                ON products.category_id = categories.id

             LEFT JOIN suppliers
                ON products.supplier_id = suppliers.id

             ORDER BY products.id ASC`
        );


        const fields = [
            "id",
            "name",
            "sku",
            "price",
            "quantity",
            "category",
            "supplier",
            "created_at"
        ];


        const parser = new Parser({
            fields: fields
        });


        const csv = parser.parse(result.rows);


        res.header(
            "Content-Type",
            "text/csv"
        );

        res.attachment(
            "products.csv"
        );


        res.send(csv);


    } catch (error) {

        console.log(error);

        res.status(500).json({
            message: "CSV export failed"
        });
    }
};


module.exports = {
    exportProductsCSV
};