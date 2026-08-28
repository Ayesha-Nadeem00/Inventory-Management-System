const express = require("express");

const upload = require("../middleware/uploadMiddleware");

const {
    createProduct,
    getProducts,
    getProductById,
    updateProduct,
    deleteProduct,
    uploadProductImage
} = require("../controllers/productController");



const router = express.Router();

router.post("/", createProduct);

router.get("/", getProducts);

router.get("/:id", getProductById);

router.put("/:id", updateProduct);

router.delete("/:id", deleteProduct);

router.post("/:id/image", upload.single("image"), uploadProductImage);

module.exports = router;