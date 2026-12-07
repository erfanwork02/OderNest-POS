const createHttpError = require("http-errors");

const requireRoles = (...roles) => (req, res, next) => {
    if (!req.user) return next(createHttpError(401, "Please sign in."));
    if (!roles.includes(req.user.role)) return next(createHttpError(403, "You do not have access to the kitchen."));
    next();
};

module.exports = { requireRoles };
