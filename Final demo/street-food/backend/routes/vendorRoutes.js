const express = require('express');
const {
    createVendor,
    getVendors,
    getVendorById,
    updateVendor,
    deleteVendor
} = require('../controllers/vendorController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

/**
 * @swagger
 * /api/vendors:
 *   get:
 *     summary: Get all vendors
 *     description: Retrieve all active vendors with optional filtering by cuisine
 *     tags: [Vendors]
 *     parameters:
 *       - in: query
 *         name: cuisine
 *         schema:
 *           type: string
 *         description: Filter by cuisine type (case-insensitive partial match)
 *     responses:
 *       200:
 *         description: List of vendors retrieved successfully
 *       500:
 *         description: Server error
 */
router.get('/', getVendors);

/**
 * @swagger
 * /api/vendors/{id}:
 *   get:
 *     summary: Get vendor by ID
 *     description: Retrieve a specific vendor by their ID
 *     tags: [Vendors]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Vendor ID
 *     responses:
 *       200:
 *         description: Vendor found
 *       404:
 *         description: Vendor not found
 */
router.get('/:id', getVendorById);

/**
 * @swagger
 * /api/vendors:
 *   post:
 *     summary: Create a new vendor
 *     description: Add a new vendor (requires authentication)
 *     tags: [Vendors]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - cuisineType
 *               - location
 *             properties:
 *               name:
 *                 type: string
 *                 example: "Tasty Bites"
 *               cuisineType:
 *                 type: string
 *                 enum: [Indian, Chinese, Italian, Mexican, Japanese, Thai, American, Mediterranean, Street Food, Desserts, Beverages, Other]
 *                 example: "Indian"
 *               location:
 *                 type: object
 *                 properties:
 *                   address:
 *                     type: string
 *                     example: "123 Main Street"
 *                   city:
 *                     type: string
 *                     example: "Mumbai"
 *                   coordinates:
 *                     type: object
 *                     properties:
 *                       lat:
 *                         type: number
 *                         example: 19.076
 *                       lng:
 *                         type: number
 *                         example: 72.8777
 *               description:
 *                 type: string
 *                 example: "Best street food in town"
 *     responses:
 *       201:
 *         description: Vendor created successfully
 *       400:
 *         description: Bad request
 *       401:
 *         description: Not authorized
 */
router.post('/', protect, createVendor);

/**
 * @swagger
 * /api/vendors/{id}:
 *   put:
 *     summary: Update a vendor
 *     description: Update vendor details (owner only)
 *     tags: [Vendors]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               cuisineType:
 *                 type: string
 *               location:
 *                 type: object
 *               description:
 *                 type: string
 *     responses:
 *       200:
 *         description: Vendor updated successfully
 *       401:
 *         description: Not authorized
 *       404:
 *         description: Vendor not found
 */
router.put('/:id', protect, updateVendor);

/**
 * @swagger
 * /api/vendors/{id}:
 *   delete:
 *     summary: Delete a vendor
 *     description: Delete a vendor (owner only)
 *     tags: [Vendors]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Vendor deleted successfully
 *       401:
 *         description: Not authorized
 *       404:
 *         description: Vendor not found
 */
router.delete('/:id', protect, deleteVendor);

module.exports = router;
