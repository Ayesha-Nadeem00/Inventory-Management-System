const express = require("express");

const {
    exportProductsCSV
} = require("../controllers/exportController");

const router = express.Router();


router.get(
    "/products/csv",
    exportProductsCSV
);


module.exports = router;