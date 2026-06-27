const express = require('express');
const musicController = require("../controllers/music.controller")
const authMiddleware = require("../middlewares/auth.middleware")
const multer = require('multer');

const upload = multer({
    storage: multer.memoryStorage()
})

const router = express.Router();


router.post("/upload", authMiddleware.authArtist, musicController.allowMusicUpload, upload.single("music"), musicController.createMusic)

router.post("/album", authMiddleware.authArtist, musicController.allowMusicUpload, musicController.createAlbum)

router.get("/", authMiddleware.auth, musicController.getAllMusics)

router.get("/albums", authMiddleware.auth, musicController.getAllAlbums)

router.get("/albums/:albumId", authMiddleware.auth, musicController.getAlbumById)

router.post(
    "/:musicId/favorite",
    authMiddleware.auth,
    musicController.toggleFavorite
);

router.get(
    "/favorites",
    authMiddleware.auth,
    musicController.getFavorites
);

module.exports = router;