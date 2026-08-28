const multer = require("multer");


// Storage settings
const storage = multer.diskStorage({

    destination: (req, file, cb) => {
        cb(null, "uploads/");
    },

    filename: (req, file, cb) => {
        const fileName = Date.now() + "-" + file.originalname;

        cb(null, fileName);
    }

});


// Allow only image files
const fileFilter = (req, file, cb) => {

    if (
        file.mimetype === "image/jpeg" ||
        file.mimetype === "image/png" ||
        file.mimetype === "image/jpg" ||
        file.mimetype === "image/webp"
    ) {
        cb(null, true);
    } else {
        cb(new Error("Only image files are allowed"));
    }

};


const upload = multer({
    storage: storage,
    fileFilter: fileFilter
});


module.exports = upload;