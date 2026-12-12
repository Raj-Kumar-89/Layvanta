// const db = require("../config/db");

// exports.addFavorite = async (req, res) => {
//     try {
//         const templateId = Number(req.params.templateId);

//         if (!Number.isSafeInteger(templateId) || templateId < 1) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Invalid template ID",
//             });
//         }

//         const template = await db("templates").where({ id: templateId }).first("id");

//         if (!template) {
//             return res.status(404).json({
//                 success: false,
//                 message: "Template not found",
//             });
//         }

//         const [favorite] = await db("favorites").insert({
//             user_id: req.user.id,
//             template_id: templateId,
//         })
//         .onConflict(["user_id", "template_id"])
//         .ignore()
//         .returning(["id", "user_id", "template_id"]);

//         if (!favorite) {
//             return res.status(200).json({
//                 success: true,
//                 message: "Template is already in favorites",
//             });
//         }

//         return res.status(201).json({
//             success: true,
//             message: "Template added to favorites",
//             favorite,
//         });
//     } catch (error) {
//         console.error("Add favorite error:", error.message);

//         return res.status(500).json({
//             success: false,
//             message: "Unable to add favorite",
//         });
//     }
// };

// exports.getFavorites = async (req, res) => {
//     try {
//         const favorites = await db("favorites").join(
//             "templates",
//             "favorites.template_id",
//             "templates.id"
//         )
//         .where("favorites.user_id", req.user.id)
//         .select(
//             "templates.id",
//             "templates.name",
//             "templates.description",
//             "templates.thumbnail_url",
//             "templates.category",
//             "favorites.created_at as favorited_at"
//         )
//         .orderBy("favorites.created_at", "desc");

//         return res.status(200).json({
//             success: true,
//             count: favorites.length,
//             favorites,
//         });
//     } catch (error) {
//         console.error("Get favorites error:", error.message);

//         return res.status(500).json({
//             success: false,
//             message: "Unable to fetch favorites",
//         });
//     }
// };

// exports.removeFavorite = async (req, res) => {
//     try {
//         const templateId = Number(req.params.templateId);

//         if (!Number.isSafeInteger(templateId) || templateId < 1) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Invalid template ID",
//             });
//         }

//         const deletedCount = await db("favorites").where({
//             user_id: req.user.id,
//             template_id: templateId,
//         }).del();

//         if (deletedCount === 0) {
//             return res.status(404).json({
//                 success: false,
//                 message: "Favorite not found",
//             });
//         }

//         return res.status(200).json({
//             success: true,
//             message: "Template removed from favorites",
//         });
//     } catch (error) {
//         console.error("Remove favorite error:", error.message);

//         return res.status(500).json({
//             success: false,
//             message: "Unable to remove favorite",
//         });
//     }
// };


const db = require("../config/db");

// ADD FAVORITE
exports.addFavorite = async (req, res) => {
    try {
        const templateId = Number(req.params.templateId);

        if (!Number.isSafeInteger(templateId) || templateId < 1) {
            return res.status(400).json({
                success: false,
                message: "Invalid template ID",
            });
        }

        // Check whether template exists
        const templateResult = await db.query(
            "SELECT id FROM templates WHERE id = $1",
            [templateId]
        );

        if (templateResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Template not found",
            });
        }

        // Insert favorite
        const result = await db.query(
            `INSERT INTO favorites (user_id, template_id)
             VALUES ($1, $2)
             ON CONFLICT (user_id, template_id)
             DO NOTHING
             RETURNING id, user_id, template_id`,
            [req.user.id, templateId]
        );

        const favorite = result.rows[0];

        if (!favorite) {
            return res.status(200).json({
                success: true,
                message: "Template is already in favorites",
            });
        }

        return res.status(201).json({
            success: true,
            message: "Template added to favorites",
            favorite,
        });

    } catch (error) {
        console.error("Add favorite error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to add favorite",
        });
    }
};


// GET FAVORITES
exports.getFavorites = async (req, res) => {
    try {
        const result = await db.query(
            `SELECT
                templates.id,
                templates.name,
                templates.description,
                templates.thumbnail_url,
                templates.category,
                favorites.created_at AS favorited_at
             FROM favorites
             INNER JOIN templates
                ON favorites.template_id = templates.id
             WHERE favorites.user_id = $1
             ORDER BY favorites.created_at DESC`,
            [req.user.id]
        );

        const favorites = result.rows;

        return res.status(200).json({
            success: true,
            count: favorites.length,
            favorites,
        });

    } catch (error) {
        console.error("Get favorites error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch favorites",
        });
    }
};


// REMOVE FAVORITE
exports.removeFavorite = async (req, res) => {
    try {
        const templateId = Number(req.params.templateId);

        if (!Number.isSafeInteger(templateId) || templateId < 1) {
            return res.status(400).json({
                success: false,
                message: "Invalid template ID",
            });
        }

        // Delete favorite
        const result = await db.query(
            `DELETE FROM favorites
             WHERE user_id = $1
             AND template_id = $2`,
            [req.user.id, templateId]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({
                success: false,
                message: "Favorite not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Template removed from favorites",
        });

    } catch (error) {
        console.error("Remove favorite error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to remove favorite",
        });
    }
};
