const express = require('express');
const { pool } = require('../config/database');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Helper function to handle CRUD operations for mapping tables
const createMappingRoutes = (routeName, tableName, fieldNames) => {
  // POST route
  router.post(`/${routeName}`, protect, authorize('admin'), async (req, res) => {
    const [field1, field2] = fieldNames;
    const values = [req.body[field1], req.body[field2]];

    try {
      const [result] = await pool.query(
        `INSERT INTO ${tableName} (${field1}, ${field2}) VALUES (?, ?)`,
        values
      );
      
      res.json({
        success: true,
        data: { id: result.insertId, [field1]: values[0], [field2]: values[1] }
      });
    } catch (error) {
      console.error(`Create ${routeName} error:`, error);
      res.status(500).json({
        success: false,
        error: 'Server error'
      });
    }
  });

  // Random assignment route
  router.post(`/${routeName}/random`, protect, authorize('admin'), async (req, res) => {
    const [table1, table2] = fieldNames.map(field => field.replace('_id', '') + 's');
    
    try {
      const [entities1] = await pool.execute(`SELECT id FROM ${table1}`);
      const [entities2] = await pool.execute(`SELECT id FROM ${table2}`);

      for (const entity2 of entities2) {
        const randomEntity1 = entities1[Math.floor(Math.random() * entities1.length)];
        await pool.execute(
          `INSERT INTO ${tableName} (${fieldNames[0]}, ${fieldNames[1]}) VALUES (?, ?)`,
          [randomEntity1.id, entity2.id]
        );
      }

      res.json({
        success: true,
        message: `Random ${routeName} assignments created successfully`
      });
    } catch (error) {
      console.error(`Random ${routeName} error:`, error);
      res.status(500).json({
        success: false,
        error: 'Server error'
      });
    }
  });

  // GET route
  router.get(`/${routeName}`, protect, async (req, res) => {
    try {
      let query = `SELECT * FROM ${tableName} WHERE 1=1`;
      const queryParams = [];

      for (const field of [...fieldNames, 'id']) {
        if (req.query[field]) {
          query += ` AND ${field} = ?`;
          queryParams.push(req.query[field]);
        }
      }

      query += ' ORDER BY id DESC';

      const [results] = await pool.execute(query, queryParams);

      res.json({
        success: true,
        count: results.length,
        data: results
      });
    } catch (error) {
      console.error(`Get ${routeName} error:`, error);
      res.status(500).json({
        success: false,
        error: 'Server error'
      });
    }
  });

  // PUT route
  router.put(`/${routeName}/:id`, protect, authorize('admin'), async (req, res) => {
    try {
      const updates = [];
      const values = [];

      for (const field of fieldNames) {
        if (req.body[field] !== undefined) {
          updates.push(`${field} = ?`);
          values.push(req.body[field]);
        }
      }

      if (updates.length === 0) {
        return res.status(400).json({
          success: false,
          error: 'No fields to update'
        });
      }

      values.push(req.params.id);
      const query = `UPDATE ${tableName} SET ${updates.join(', ')} WHERE id = ?`;

      await pool.execute(query, values);

      res.json({
        success: true,
        message: `${routeName} updated successfully`
      });
    } catch (error) {
      console.error(`Update ${routeName} error:`, error);
      res.status(500).json({
        success: false,
        error: 'Server error'
      });
    }
  });

  // DELETE route
  router.delete(`/${routeName}/:id`, protect, authorize('admin'), async (req, res) => {
    try {
      await pool.execute(`DELETE FROM ${tableName} WHERE id = ?`, [req.params.id]);
      
      res.json({
        success: true,
        message: `${routeName} deleted successfully`
      });
    } catch (error) {
      console.error(`Delete ${routeName} error:`, error);
      res.status(500).json({
        success: false,
        error: 'Server error'
      });
    }
  });
};

// Create routes for all mapping tables
createMappingRoutes('teacher-class', 'teacher_class', ['teacher_id', 'class_id']);
createMappingRoutes('teacher-subject', 'teacher_subject', ['teacher_id', 'subject_id']);
createMappingRoutes('student-subject', 'student_subject', ['student_id', 'subject_id']);
createMappingRoutes('teacher-student', 'teacher_student', ['teacher_id', 'student_id']);
createMappingRoutes('subject-class', 'subject_class', ['subject_id', 'class_id']);
createMappingRoutes('student-class', 'student_class', ['student_id', 'class_id']);

module.exports = router;