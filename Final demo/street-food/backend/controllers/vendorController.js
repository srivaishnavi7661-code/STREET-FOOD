const Vendor = require('../models/Vendor');

// @route   POST /api/vendors
// @desc    Create a new vendor (protected - logged-in users only)
exports.createVendor = async (req, res) => {
    try {
        const { name, cuisineType, location, description } = req.body;

        // Validate required fields
        if (!name || !cuisineType || !location) {
            return res.status(400).json({
                success: false,
                message: 'Please provide name, cuisineType, and location'
            });
        }

        // Validate location structure
        if (!location.address || !location.coordinates) {
            return res.status(400).json({
                success: false,
                message: 'Location must include address and coordinates'
            });
        }

        if (!location.coordinates.lat || !location.coordinates.lng) {
            return res.status(400).json({
                success: false,
                message: 'Coordinates must include lat and lng'
            });
        }

        // Create new vendor with the authenticated user's ID
        const newVendor = await Vendor.create({
            name,
            cuisineType,
            address: location.address,
            city: location.city || '',
            lat: location.coordinates.lat,
            lng: location.coordinates.lng,
            description: description || '',
            user_id: req.user.id
        });

        res.status(201).json({
            success: true,
            message: 'Vendor created successfully',
            vendor: newVendor
        });
    } catch (error) {
        console.error('Error in createVendor:', error);
        res.status(500).json({ success: false, message: 'Server error creating vendor' });
    }
};

// @route   GET /api/vendors
// @desc    Get all vendors (public, with optional filters)
// @access  Public
exports.getVendors = async (req, res) => {
    try {
        // Build filter object from query params
        const filters = {};

        // Filter by cuisine type
        if (req.query.cuisine) {
            filters.cuisineType = req.query.cuisine;
        }

        const vendors = await Vendor.findAll(filters);

        res.status(200).json({
            success: true,
            count: vendors.length,
            vendors
        });
    } catch (error) {
        console.error('Error in getVendors:', error);
        res.status(500).json({ success: false, message: 'Server error fetching vendors' });
    }
};

// @route   GET /api/vendors/:id
// @desc    Get vendor by ID
// @access  Public
exports.getVendorById = async (req, res) => {
    try {
        const vendor = await Vendor.findById(req.params.id);

        if (!vendor) {
            return res.status(404).json({ success: false, message: 'Vendor not found' });
        }

        res.status(200).json({
            success: true,
            vendor
        });
    } catch (error) {
        console.error('Error in getVendorById:', error);
        res.status(500).json({ success: false, message: 'Server error fetching vendor' });
    }
};

// @route   PUT /api/vendors/:id
// @desc    Update vendor
// @access  Private (owner only)
exports.updateVendor = async (req, res) => {
    try {
        const vendor = await Vendor.findById(req.params.id);

        if (!vendor) {
            return res.status(404).json({ success: false, message: 'Vendor not found' });
        }

        // Check if user owns this vendor
        if (vendor.user_id !== req.user.id) {
            return res.status(403).json({ success: false, message: 'Not authorized to update this vendor' });
        }

        const { name, cuisineType, location, description } = req.body;

        const updateData = {};
        if (name) updateData.name = name;
        if (cuisineType) updateData.cuisineType = cuisineType;
        if (location) {
            if (location.address) updateData.address = location.address;
            if (location.city) updateData.city = location.city;
            if (location.coordinates) {
                if (location.coordinates.lat) updateData.lat = location.coordinates.lat;
                if (location.coordinates.lng) updateData.lng = location.coordinates.lng;
            }
        }
        if (description) updateData.description = description;

        await Vendor.update(req.params.id, updateData);

        const updatedVendor = await Vendor.findById(req.params.id);

        res.status(200).json({
            success: true,
            message: 'Vendor updated successfully',
            vendor: updatedVendor
        });
    } catch (error) {
        console.error('Error in updateVendor:', error);
        res.status(500).json({ success: false, message: 'Server error updating vendor' });
    }
};

// @route   DELETE /api/vendors/:id
// @desc    Delete vendor
// @access  Private (owner only)
exports.deleteVendor = async (req, res) => {
    try {
        const vendor = await Vendor.findById(req.params.id);

        if (!vendor) {
            return res.status(404).json({ success: false, message: 'Vendor not found' });
        }

        // Check if user owns this vendor
        if (vendor.user_id !== req.user.id) {
            return res.status(403).json({ success: false, message: 'Not authorized to delete this vendor' });
        }

        await Vendor.delete(req.params.id);

        res.status(200).json({
            success: true,
            message: 'Vendor deleted successfully'
        });
    } catch (error) {
        console.error('Error in deleteVendor:', error);
        res.status(500).json({ success: false, message: 'Server error deleting vendor' });
    }
};
