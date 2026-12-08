// cloudinary setup. 
// for this project we use cloudinary to upload listing pictures and store these links in mongodb.
// citation: https://cloudinary.com/documentation/getting_started_with_cloudinary_node_tutorial

const cloudinary = require("cloudinary").v2;

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

function uploadToCloudinary(buffer) {
    return new Promise((resolve, reject) => {
        cloudinary.uploader
            .upload_stream({ folder: "listings" }, (err, result) =>
                err ? reject(err) : resolve(result))
            .end(buffer);
    });
}

module.exports = { cloudinary, uploadToCloudinary };
