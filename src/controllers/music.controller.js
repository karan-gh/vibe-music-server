const musicModel = require("../models/music.model");
const albumModel = require("../models/album.model");
const { uploadFile } = require("../services/storage.service")
const jwt = require("jsonwebtoken");
const userModel = require("../models/user.model");


// Public creator features are temporarily disabled.
const allowMusicUpload = (req, res, next) => {

    if (req.user.username !== "Karan0rd") {
        return res.status(403).json({
            success: false,
            message: "Sorry! 😊 Creator features are disabled to prevent misuse."
        });
    }

    next();
};


//To add music as an artist 
async function createMusic(req, res) {
    const { title } = req.body;
    const file = req.file;

    const result = await uploadFile(file.buffer.toString('base64'))

    const music = await musicModel.create({
        uri: result.url,
        title,
        artist: req.user.id,
    })

    res.status(201).json({
        message: "Music created successfully",
        music: {
            id: music._id,
            uri: music.uri,
            title: music.title,
            artist: music.artist,
        }
    })

}

//To create an album by adding existing songs by an artist
async function createAlbum(req, res) {

    const { title, musics } = req.body;

    const album = await albumModel.create({
        title,
        artist: req.user.id,
        musics: musics,
    })

    res.status(201).json({
        message: "Album created successfully",
        album: {
            id: album._id,
            title: album.title,
            artist: album.artist,
            musics: album.musics,
        }
    })
}


async function getAllMusics(req, res) {
    const musics = await musicModel
        .find()
        .limit(100)   // This fetches only 100 musics
        .populate("artist", "username")
 
    res.status(200).json({
        message: "Musics fetched successfully",
        musics: musics
    })
}

async function getAllAlbums(req, res) {

    const albums = await albumModel.find()
                .select("title artist")
                .populate("artist", "username")

    res.status(200).json({
        message: "Albums fetched successfully",
        albums: albums,
    })

}

async function getAlbumById(req, res) {

    const albumId = req.params.albumId;

    const album = await albumModel.findById(albumId).populate("artist", "username").populate("musics")

    return res.status(200).json({
        message: "Album fetched successfully",
        album: album,
    })

}


async function toggleFavorite(req, res) {
    const { musicId } = req.params;

    const user = await userModel.findById(req.user.id);

    if (!user) {
        return res.status(404).json({
            message: "User not found"
        });
    }

    const isFavorite = user.favorites.includes(musicId);

    if (isFavorite) {
        user.favorites = user.favorites.filter(
            id => id.toString() !== musicId
        );

        await user.save();
        return res.sendStatus(204);

    }

    user.favorites.push(musicId);

    await user.save();
    return res.sendStatus(204);
}

async function getFavorites(req, res) {

    const user = await userModel
        .findById(req.user.id)
        .populate({
            path: "favorites",
            populate: {
                path: "artist",
                select: "username"
            }
        });

    if (!user) {
        return res.status(404).json({
            message: "User not found"
        });
    }

    res.status(200).json({
        favorites: user.favorites
    });
}

module.exports = { allowMusicUpload, 
                    createMusic, 
                    createAlbum, 
                    getAllMusics, 
                    getAllAlbums, 
                    getAlbumById, 
                    toggleFavorite, 
                    getFavorites
                }
                