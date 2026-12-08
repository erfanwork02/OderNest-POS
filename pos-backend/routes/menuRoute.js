const express = require("express");

const {
  getMenu,
  addCategory,
  addDish,
  deleteCategory,
  deleteDish,
} = require("../controllers/menuController");

const {
  isVerifiedUser,
} = require("../middleware/tokenVerification");

const router = express.Router();

router.use(isVerifiedUser);

// ADMIN CHECK
const isAdmin = (
  req,
  res,
  next
) => {
  if (req.user?.role !== "Admin") {
    return res.status(403).json({
      success: false,
      message:
        "Only administrators can manage the menu.",
    });
  }

  next();
};

// GET MENU
router.get("/", getMenu);

// ADD CATEGORY
router.post(
  "/category",
  isAdmin,
  addCategory
);

// DELETE CATEGORY
router.delete(
  "/category/:categoryId",
  isAdmin,
  deleteCategory
);

// ADD DISH
router.post(
  "/category/:categoryId/dish",
  isAdmin,
  addDish
);

// DELETE DISH
router.delete(
  "/category/:categoryId/dish/:dishId",
  isAdmin,
  deleteDish
);

module.exports = router;