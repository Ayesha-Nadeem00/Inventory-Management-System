const express = require("express");

const {
    updateStock,
    getInventoryHistory,
    getAllInventoryHistory
} = require("../controllers/inventoryController");

const router = express.Router();

// IMPORTANT:
// Specific route first
router.get("/history", getAllInventoryHistory);

// Update stock
router.patch("/:productId", updateStock);


// Get product inventory history
router.get("/:productId/history", getInventoryHistory);


module.exports = router;