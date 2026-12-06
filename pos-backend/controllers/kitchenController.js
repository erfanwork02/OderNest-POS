const createHttpError = require("http-errors");
const mongoose = require("mongoose");
const Order = require("../models/orderModels");
const progressStatus = /^in[\s-]*progress$/i;
const kitchenFields = "customerDetails.name items table orderDate createdAt orderStatus";

const getKitchenOrders = async (req, res, next) => {
    try {
        const orders = await Order.find({ orderStatus: /^(in[\s-]*progress|ready|completed)$/i })
            .select(kitchenFields).populate("table", "tableNo").sort({ createdAt: 1 });
        res.json({ data: orders });
    } catch (error) { next(error); }
};

const transitionKitchenOrder = (fromStatus, toStatus, message) => async (req, res, next) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) return next(createHttpError(400, "Invalid order ID."));
        // Conditional write prevents stale kitchen screens from reopening completed orders.
        let order = await Order.findOneAndUpdate(
            { _id: id, orderStatus: fromStatus },
            { orderStatus: toStatus },
            { returnDocument: "after", runValidators: true }
        ).select(kitchenFields);
        if (!order) {
            order = await Order.findById(id).select(kitchenFields);
            if (!order) return next(createHttpError(404, "Order not found."));
            if (order.orderStatus.toLowerCase() !== toStatus.toLowerCase()) return next(createHttpError(409, "This order cannot move to that status. Refresh the kitchen."));
        }
        res.json({ success: true, message, data: order });
    } catch (error) { next(error); }
};

const markKitchenOrderReady = transitionKitchenOrder(progressStatus, "Ready", "Order is ready for pickup.");
const markKitchenOrderCompleted = transitionKitchenOrder(/^ready$/i, "Completed", "Order picked up and completed.");

module.exports = { getKitchenOrders, markKitchenOrderReady, markKitchenOrderCompleted };
