// multer handles the uploads for the listing images to cloudinary 
const multer = require("multer");

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { files: 9, fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith("image/")) cb(null, true);
        else cb(new Error("Only images are allowed"));
    },
});

module.exports = upload;