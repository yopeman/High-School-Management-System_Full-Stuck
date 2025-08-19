const express = require('express');
const { body, validationResult } = require('express-validator');
const { pool } = require('../config/database');
const { protect } = require('../middleware/auth');
const { uploadProfileImage } = require('../middleware/upload');
const multer = require('multer');
const path = require('path');

const router = express.Router();

/**
 * @swagger
 * /api/profile:
 *   put:
 *     summary: Update user profile
 *     description: Updates the authenticated user's profile information
 *     tags: [Profile]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: "John Doe"
 *               email:
 *                 type: string
 *                 format: email
 *                 example: "john.doe@example.com"
 *               phone:
 *                 type: string
 *                 example: "+1234567890"
 *               address:
 *                 type: string
 *                 example: "123 Main St, City, State"
 *     responses:
 *       200:
 *         description: Profile updated successfully
 *       400:
 *         description: Bad request - Invalid data
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *       500:
 *         description: Internal server error
 */
router.put('/', protect, [
  body('name').optional()
    .isLength({ min: 2, max: 100 }).withMessage('Name must be between 2 and 100 characters long')
    .matches(/^[a-zA-Z\s]+$/).withMessage('Name can only contain letters and spaces'),
  body('email').optional().isEmail().withMessage('Please provide a valid email address'),
  body('phone').optional().isLength({ min: 10 }).withMessage('Phone number must be at least 10 characters long'),
  body('address').optional().isLength({ min: 5 }).withMessage('Address must be at least 5 characters long')
], async (req, res) => {
  try {
    console.log('📝 Backend: Profile update request received');
    console.log('📝 Backend: Request body:', req.body);
    console.log('📝 Backend: Request user:', req.user);
    
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('❌ Backend: Validation errors:', errors.array());
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        errors: errors.array()
      });
    }

    const { name, email, phone, address } = req.body;
    const userId = req.user.id;
    console.log('📝 Backend: Processing update for user ID:', userId);
    console.log('📝 Backend: Update fields:', { name, email, phone, address });

    // Check if email is already taken by another user
    if (email) {
      const [existingUsers] = await pool.execute(
        'SELECT id FROM users WHERE email = ? AND id != ?',
        [email, userId]
      );
      
      if (existingUsers.length > 0) {
        console.log('❌ Backend: Email already taken by user ID:', existingUsers[0].id);
        return res.status(400).json({
          success: false,
          error: 'Email is already taken by another user'
        });
      }
    }

    // Build update query dynamically
    const updateFields = [];
    const updateValues = [];
    
    if (name !== undefined) {
      // Sanitize name: trim whitespace and capitalize first letter of each word
      const sanitizedName = name.trim().replace(/\s+/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
      updateFields.push('name = ?');
      updateValues.push(sanitizedName);
    }
    if (email !== undefined) {
      updateFields.push('email = ?');
      updateValues.push(email);
    }
    if (phone !== undefined) {
      updateFields.push('phone = ?');
      updateValues.push(phone);
    }
    if (address !== undefined) {
      updateFields.push('address = ?');
      updateValues.push(address);
    }

    if (updateFields.length === 0) {
      console.log('❌ Backend: No fields to update');
      return res.status(400).json({
        success: false,
        error: 'No fields to update'
      });
    }

    updateValues.push(userId);
    console.log('📝 Backend: Update query fields:', updateFields);
    console.log('📝 Backend: Update values:', updateValues);
    
    const [result] = await pool.execute(
      `UPDATE users SET ${updateFields.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      updateValues
    );
    console.log('📝 Backend: Database update result:', result);

    if (result.affectedRows === 0) {
      console.log('❌ Backend: User not found in database');
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Get updated user data
    const [users] = await pool.execute(
      'SELECT id, name, email, role, profile_image, phone, address, created_at, updated_at FROM users WHERE id = ?',
      [userId]
    );
    console.log('📝 Backend: Updated user data:', users[0]);

    res.json({
      success: true,
      data: users[0]
    });
    console.log('✅ Backend: Profile updated successfully');
  } catch (error) {
    console.error('❌ Backend: Update profile error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

/**
 * @swagger
 * /api/profile/image:
 *   patch:
 *     summary: Update user profile image
 *     description: Updates the authenticated user's profile image
 *     tags: [Profile]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               profile_image:
 *                 type: string
 *                 format: binary
 *                 description: Profile image file
 *     responses:
 *       200:
 *         description: Profile image updated successfully
 *       400:
 *         description: Bad request - Invalid file or no file provided
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *       500:
 *         description: Internal server error
 */
// Error handling wrapper for multer
const handleUploadError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    console.log('❌ Multer error:', err);
    return res.status(400).json({
      success: false,
      error: `File upload error: ${err.message}`
    });
  } else if (err) {
    console.log('❌ Other upload error:', err);
    return res.status(400).json({
      success: false,
      error: err.message || 'File upload failed'
    });
  }
  next();
};

router.patch('/image', protect, handleUploadError, uploadProfileImage, async (req, res) => {
  try {
    console.log('🖼️ Backend: Profile image upload request received');
    console.log('🖼️ Backend: Request headers:', req.headers);
    console.log('🖼️ Backend: Request file:', req.file);
    console.log('🖼️ Backend: Request user:', req.user);
    
    if (!req.file) {
      console.log('❌ Backend: No file provided');
      return res.status(400).json({
        success: false,
        error: 'No profile image file provided'
      });
    }

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
    if (!allowedTypes.includes(req.file.mimetype)) {
      console.log('❌ Backend: Invalid file type:', req.file.mimetype);
      return res.status(400).json({
        success: false,
        error: 'Invalid file type. Only JPEG, PNG, and GIF images are allowed.'
      });
    }

    const userId = req.user.id;
    console.log('🖼️ Backend: Processing upload for user ID:', userId);

    // Get the file path relative to uploads directory
    // Use path.relative to get the proper relative path
    const uploadsDir = path.join(__dirname, '../uploads');
    const relativePath = path.relative(uploadsDir, req.file.path).replace(/\\/g, '/');
    const profileImagePath = `/uploads/${relativePath}`;
    console.log('🖼️ Backend: File path:', req.file.path);
    console.log('🖼️ Backend: Uploads directory:', uploadsDir);
    console.log('🖼️ Backend: Relative path:', relativePath);
    console.log('🖼️ Backend: Profile image path:', profileImagePath);

    // Update user's profile image in database
    const [result] = await pool.execute(
      'UPDATE users SET profile_image = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [profileImagePath, userId]
    );
    console.log('🖼️ Backend: Database update result:', result);

    if (result.affectedRows === 0) {
      console.log('❌ Backend: User not found in database');
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Get updated user data
    const [users] = await pool.execute(
      'SELECT id, name, email, role, profile_image, phone, address, created_at, updated_at FROM users WHERE id = ?',
      [userId]
    );
    console.log('🖼️ Backend: Updated user data:', users[0]);

    res.json({
      success: true,
      data: users[0]
    });
    console.log('✅ Backend: Profile image updated successfully');
  } catch (error) {
    console.error('❌ Backend: Update profile image error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

/**
 * @swagger
 * /api/profile:
 *   get:
 *     summary: Get user profile
 *     description: Gets the authenticated user's profile information
 *     tags: [Profile]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Profile retrieved successfully
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *       500:
 *         description: Internal server error
 */
router.get('/', protect, async (req, res) => {
  try {
    console.log('👤 Backend: Get profile request received');
    console.log('👤 Backend: Request user:', req.user);
    
    const userId = req.user.id;
    console.log('👤 Backend: Getting profile for user ID:', userId);

    const [users] = await pool.execute(
      'SELECT id, name, email, role, profile_image, phone, address, created_at, updated_at FROM users WHERE id = ?',
      [userId]
    );
    console.log('👤 Backend: Database query result:', users);

    if (users.length === 0) {
      console.log('❌ Backend: User not found in database');
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    console.log('👤 Backend: User profile data:', users[0]);
    res.json({
      success: true,
      data: users[0]
    });
    console.log('✅ Backend: Profile retrieved successfully');
  } catch (error) {
    console.error('❌ Backend: Get profile error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

module.exports = router;
