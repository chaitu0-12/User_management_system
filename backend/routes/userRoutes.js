// backend/routes/userRoutes.js
import express from 'express';
import {
  registerUser,
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
  toggleStatus,
} from '../controllers/userController.js';
import { upload } from '../utils/upload.js';
import { userValidationRules, validate } from '../middleware/validateUser.js';

const router = express.Router();

// Public routes (no auth for this demo)
router.post('/', upload.single('profilePicture'), userValidationRules(), validate, registerUser);
router.get('/', getUsers);
router.get('/:id', getUserById);
router.put('/:id', upload.single('profilePicture'), userValidationRules(), validate, updateUser);
router.delete('/:id', deleteUser);
router.patch('/:id/status', toggleStatus);

export default router;
