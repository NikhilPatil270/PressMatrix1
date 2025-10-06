const express = require('express');
const router = express.Router();
const Newspaper = require('../models/Newspaper');
const User = require('../models/User');
const NewspaperType = require('../models/NewspaperType'); // <-- NEW IMPORT
const protect = require('../middleware/auth');

// Middleware to check user role
const checkRole = (roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        status: 'error',
        message: 'You do not have permission to perform this action'
      });
    }
    next();
  };
};

// --- FEATURE 1: Manufacturer adds a new newspaper type (Manufacturer only) ---
router.post('/add-type', protect, checkRole(['manufacturer']), async (req, res) => {
  try {
    const { name } = req.body;
    
    if (!name) {
      return res.status(400).json({ status: 'error', message: 'Newspaper name is required' });
    }

    const newspaperType = await NewspaperType.create({
      name,
      manufacturer_id: req.user._id,
    });

    res.status(201).json({
      status: 'success',
      message: 'Newspaper type created successfully',
      data: newspaperType
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ status: 'error', message: 'Newspaper name already exists' });
    }
    console.error('Add Newspaper Type error:', error);
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
});

// --- NEW ENDPOINT: Get all available newspaper types (Visible to all for dropdowns) ---
router.get('/types', protect, async (req, res) => {
  try {
    const newspaperTypes = await NewspaperType.find().select('name');
    res.json({
      status: 'success',
      data: newspaperTypes
    });
  } catch (error) {
    console.error('Error fetching newspaper types:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch newspaper types'
    });
  }
});


// --- FEATURE 2: Vendor privilege: Update unsold newspapers (Vendor only) ---
router.patch('/updateUnsold/:id', protect, checkRole(['vendor']), async (req, res) => {
  try {
    const { unsold_quantity } = req.body;
    const unsold = parseInt(unsold_quantity);

    if (isNaN(unsold) || unsold < 0) {
        return res.status(400).json({ status: 'error', message: 'Invalid unsold quantity' });
    }

    const newspaper = await Newspaper.findOne({
      _id: req.params.id,
      receiver_id: req.user._id, // Ensure the vendor is the receiver
      status: 'delivered' // Vendor reports unsold ONLY after confirming receipt ('delivered')
    });

    if (!newspaper) {
      return res.status(404).json({
        status: 'error',
        message: 'Newspaper record not found, or not ready for unsold reporting (must be delivered)'
      });
    }
    
    const maxQuantity = newspaper.received_quantity || newspaper.quantity;

    // Validate unsold quantity against received quantity
    if (unsold > maxQuantity) {
      return res.status(400).json({
        status: 'error',
        message: `Unsold quantity (${unsold}) cannot be greater than received quantity (${maxQuantity})`
      });
    }

    // Update the total_unsold field 
    newspaper.total_unsold = unsold;
    await newspaper.save();

    res.json({
      status: 'success',
      message: 'Unsold quantity reported successfully',
      data: newspaper
    });
  } catch (error) {
    console.error('Update unsold error:', error);
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
});

// --- Existing Distribution Endpoint (MODIFIED for Newspaper Type Validation) ---
router.post('/distribution', protect, async (req, res) => {
  try {
    const { newspaper_name, quantity, receiver_id } = req.body;
    const sender_id = req.user._id;

    if (!newspaper_name || !quantity || !receiver_id) {
      return res.status(400).json({ message: 'Missing required fields' });
    }
    
    // VALIDATION FOR FEATURE 1: Check if the newspaper name exists in the central list
    const newspaperType = await NewspaperType.findOne({ name: newspaper_name });
    if (!newspaperType) {
        return res.status(400).json({ message: 'Invalid newspaper name. Please select a valid type or ask the Manufacturer to create it.' });
    }

    // Get sender and receiver details
    const sender = await User.findById(sender_id);
    const receiver = await User.findById(receiver_id);

    if (!sender || !receiver) {
      return res.status(404).json({ message: 'Sender or receiver not found' });
    }

    // Validate role hierarchy
    let isValidHierarchy = false;
    let hierarchy = {};

    switch (sender.role) {
      case 'manufacturer':
        if (receiver.role !== 'district_distributor') {
          return res.status(400).json({ message: 'Manufacturer can only distribute to district distributors' });
        }
        hierarchy = {
          manufacturer_id: sender_id,
          district_distributor_id: receiver_id
        };
        isValidHierarchy = true;
        break;

      case 'district_distributor':
        if (receiver.role !== 'area_distributor') {
          return res.status(400).json({ message: 'District distributor can only distribute to area distributors' });
        }
        const manufacturer = await User.findById(sender.upper_role_id);
        if (!manufacturer || manufacturer.role !== 'manufacturer') {
          return res.status(400).json({ message: 'District distributor must be associated with a manufacturer' });
        }
        hierarchy = {
          manufacturer_id: manufacturer._id,
          district_distributor_id: sender_id,
          area_distributor_id: receiver_id
        };
        isValidHierarchy = true;
        break;

      case 'area_distributor':
        if (receiver.role !== 'vendor') {
          return res.status(400).json({ message: 'Area distributor can only distribute to vendors' });
        }
        const districtDistributor = await User.findById(sender.upper_role_id);
        if (!districtDistributor || districtDistributor.role !== 'district_distributor') {
          return res.status(400).json({ message: 'Invalid district distributor association' });
        }
        const manufacturerForArea = await User.findById(districtDistributor.upper_role_id);
        if (!manufacturerForArea || manufacturerForArea.role !== 'manufacturer') {
          return res.status(400).json({ message: 'Invalid manufacturer association' });
        }
        hierarchy = {
          manufacturer_id: manufacturerForArea._id,
          district_distributor_id: districtDistributor._id,
          area_distributor_id: sender_id,
          vendor_id: receiver_id
        };
        isValidHierarchy = true;
        break;

      default:
        return res.status(400).json({ message: 'Invalid sender role' });
    }

    if (!isValidHierarchy) {
      return res.status(400).json({ message: 'Invalid role hierarchy' });
    }

    // Create distribution record
    const distribution = new Newspaper({
      newspaper_name,
      quantity: parseInt(quantity),
      received_quantity: parseInt(quantity),
      sender_id,
      receiver_id,
      status: 'distributed',
      hierarchy
    });

    await distribution.save();

    // Add status update
    distribution.status_updates.push({
      status: 'distributed',
      updated_by: sender_id,
      updated_at: new Date(),
      quantity: parseInt(quantity),
      received_quantity: parseInt(quantity)
    });

    await distribution.save();

    res.status(201).json({
      message: 'Newspaper distributed successfully',
      data: distribution
    });
  } catch (error) {
    console.error('Distribution error:', error);
    res.status(500).json({ message: 'Error distributing newspaper' });
  }
});

// Update newspaper status when received (kept as is)
router.patch('/updateStatus/:id', protect, async (req, res) => {
  try {
    const { status, received_quantity } = req.body;
    const newspaper = await Newspaper.findOne({
      _id: req.params.id,
      receiver_id: req.user._id
    });

    if (!newspaper) {
      return res.status(404).json({
        status: 'error',
        message: 'Newspaper record not found'
      });
    }

    if (received_quantity > newspaper.quantity) {
      return res.status(400).json({
        status: 'error',
        message: 'Received quantity cannot be greater than sent quantity'
      });
    }

    newspaper.status = status;
    newspaper.received_quantity = received_quantity;
    
    // Add status update to the status_updates array
    newspaper.status_updates.push({
      receiver_id: req.user._id,
      status,
      received_quantity
    });

    await newspaper.save();

    res.json({
      status: 'success',
      data: newspaper
    });
  } catch (error) {
    console.error('Status update error:', error);
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
});

// All other endpoints are compatible with the changes.

module.exports = router;