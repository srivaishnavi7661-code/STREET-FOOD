const express = require('express');
const {
    createReview,
    getVendorReviews,
    getCommunityReviews,
    likeReview
} = require('../controllers/reviewController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// POST /api/reviews - Create a new review (public - no auth required)
router.post('/', createReview);

// GET /api/reviews - Get all community reviews with sorting (public)
// Must come before /:vendorId to avoid matching it as a parameter
router.get('/', getCommunityReviews);

// GET /api/reviews/:vendorId - Get all reviews for a vendor (public)
router.get('/:vendorId', getVendorReviews);

// POST /api/reviews/:id/like - Like a review (public - no auth required)
router.post('/:id/like', likeReview);

module.exports = router;
