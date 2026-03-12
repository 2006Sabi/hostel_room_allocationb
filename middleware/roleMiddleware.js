// @desc    Warden role middleware
// @route   Middleware
export const warden = (req, res, next) => {
    if (req.user && req.user.role === 'warden') {
        next();
    } else {
        res.status(403);
        next(new Error('Not authorized as an warden'));
    }
};
