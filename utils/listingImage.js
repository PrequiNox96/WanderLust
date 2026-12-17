const DEFAULT_LISTING_IMAGE = Object.freeze({
    url: "/default.jpg",
    filename: "default-listing",
});

//Condition For Image's url
function getListingImage(listingOrImage) {
    const image = listingOrImage && listingOrImage.image ? listingOrImage.image : listingOrImage;
    if (image && typeof image.url === "string" && image.url.trim().length > 0) {
        return {
            url: image.url.trim(),
            filename: typeof image.filename === "string" && image.filename.trim().length > 0
                ? image.filename.trim()
                : DEFAULT_LISTING_IMAGE.filename,
        };
    }
    return { ...DEFAULT_LISTING_IMAGE };
}

//Adjusts the Width of the thumbnail
function getThumbnailUrl(listingOrImage, width = 200) {
    const { url } = getListingImage(listingOrImage);
    if (url.includes("/upload") && !url.includes(`/upload/w_${width}`)) {
        return url.replace("/upload", `/upload/w_${width}`);
    }
    return url;
}

//Checks whether an image (or listing's image) is a real Cloudinary asset
function isCloudinaryImage(listingOrImage) {
    const image = listingOrImage && listingOrImage.image ? listingOrImage.image : listingOrImage;
    if (!image || typeof image !== "object") {
        return false;
    }

    const filename = typeof image.filename === "string" ? image.filename.trim() : "";
    const url = typeof image.url === "string" ? image.url.trim() : "";

    if (!filename || !url) {
        return false;
    }

    if (filename === DEFAULT_LISTING_IMAGE.filename || url === DEFAULT_LISTING_IMAGE.url) {
        return false;
    }

    try {
        const parsedUrl = new URL(url);
        return (
            (parsedUrl.protocol === "https:" || parsedUrl.protocol === "http:") &&
            parsedUrl.hostname === "res.cloudinary.com"
        );
    } catch {
        return false;
    }
}

module.exports = {
    DEFAULT_LISTING_IMAGE,
    getListingImage,
    getThumbnailUrl,
    isCloudinaryImage,
};
