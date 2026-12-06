const createHttpError = require("http-errors");
const { isVerifiedUser } = require("./tokenVerification");

const requireRoles = (...roles) => (req, res, next) => {
    if (!req.user) return next(createHttpError(401, "Please sign in."));
    if (!roles.includes(req.user.role)) return next(createHttpError(403, "You do not have access to the kitchen."));
    next();
};

// Public signup must not grant kitchen access, including through the Admin role.
const authorizePrivilegedRegistration = (req, res, next) => {
    if (!["Kitchen", "Admin"].includes(req.body.role)) return next();
    isVerifiedUser(req, res, error => {
        if (error) return next(error);
        if (req.user.role !== "Admin") return next(createHttpError(403, "Only an administrator can create Kitchen or Admin accounts."));
        next();
    });
};

module.exports = { requireRoles, authorizePrivilegedRegistration };
