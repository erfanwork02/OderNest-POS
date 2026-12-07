const express = require("express");

const {
  addOrder,
  getOrders,
  getOrderById,
  updateOrder,
} = require("../controllers/orderControllers");

const { isVerifiedUser } = require("../middleware/tokenVerification");

const router = express.Router();

const { requireRoles } = require("../middleware/kitchenAccess");
const { getKitchenOrders, markKitchenOrderReady, markKitchenOrderCompleted } = require("../controllers/kitchenController");
router.get("/kitchen", isVerifiedUser, requireRoles("Chef", "Kitchen", "Admin"), getKitchenOrders);
router.patch("/kitchen/:id/ready", isVerifiedUser, requireRoles("Chef", "Kitchen", "Admin"), markKitchenOrderReady);

router.patch("/kitchen/:id/completed", isVerifiedUser, requireRoles("Chef", "Kitchen", "Admin"), markKitchenOrderCompleted);

router.route("/").post(isVerifiedUser, addOrder);
router.route("/").get(isVerifiedUser, getOrders);
router.route("/:id").get(isVerifiedUser, getOrderById);
router.route("/:id").put(isVerifiedUser, updateOrder);

module.exports = router;