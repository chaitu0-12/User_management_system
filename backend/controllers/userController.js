// backend/controllers/userController.js
import asyncHandler from 'express-async-handler';
import User from '../models/User.js';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

// Helper to delete uploaded file
const deleteFile = (filePath) => {
  try {
    fs.unlinkSync(filePath);
  } catch (e) {
    // ignore if file does not exist
  }
};

// @desc    Register a new user
// @route   POST /api/users
// @access  Public
export const registerUser = asyncHandler(async (req, res) => {
  const {
    fullName,
    email,
    password,
    mobile,
    age,
    dob,
    gender,
    country,
    state,
    hobbies,
    address,
    termsAccepted,
  } = req.body;

  // Basic validation (more can be added with a library)
  if (!fullName || !email || !password || !mobile || !age || !dob || !gender || !country || !state || !hobbies || termsAccepted === undefined) {
    res.status(400);
    throw new Error('All required fields must be provided');
  }

  // Check duplicate email
  const exists = await User.findOne({ email: email.toLowerCase().trim() });
  if (exists) {
    res.status(400);
    throw new Error('User with this email already exists');
  }

  // Build user data
  const userData = {
    fullName,
    email: email.toLowerCase().trim(),
    password,
    mobile,
    age,
    dob,
    gender,
    country,
    state,
    hobbies: Array.isArray(hobbies) ? hobbies : hobbies.split(',').map((h) => h.trim()),
    address,
    termsAccepted: termsAccepted === true || termsAccepted === 'true',
  };

  // If image uploaded
  if (req.file) {
    // Store relative path
    userData.profilePicture = `/uploads/${req.file.filename}`;
  }

  const user = await User.create(userData);

  // Return created user without password
  const { password: _, ...rest } = user.toObject();
  res.status(201).json(rest);
});

// @desc    Get all users (with optional search & status filter)
// @route   GET /api/users
// @access  Public
export const getUsers = asyncHandler(async (req, res) => {
  const { search, status } = req.query;
  const filter = {};
  if (search) {
    const regex = new RegExp(search, 'i');
    filter.$or = [{ fullName: regex }, { email: regex }];
  }
  if (status && status !== 'All') {
    filter.status = status;
  }
  const users = await User.find(filter).select('-password').exec();
  res.json(users);
});

// @desc    Get single user by ID
// @route   GET /api/users/:id
// @access  Public
export const getUserById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!id.match(/^[0-9a-fA-F]{24}$/)) {
    res.status(400);
    throw new Error('Invalid user ID');
  }
  const user = await User.findById(id).select('-password');
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  res.json(user);
});

// @desc    Update user details (excluding password & email change)
// @route   PUT /api/users/:id
// @access  Public (in real app protect with auth)
export const updateUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!id.match(/^[0-9a-fA-F]{24}$/)) {
    res.status(400);
    throw new Error('Invalid user ID');
  }
  const user = await User.findById(id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  const updatableFields = [
    'fullName',
    'mobile',
    'age',
    'dob',
    'gender',
    'country',
    'state',
    'hobbies',
    'address',
    'termsAccepted',
  ];

  updatableFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      if (field === 'hobbies') {
        user[field] = Array.isArray(req.body[field]) ? req.body[field] : req.body[field].split(',').map((h) => h.trim());
      } else {
        user[field] = req.body[field];
      }
    }
  });

  // Handle optional new profile picture
  if (req.file) {
    // delete old if exists
    if (user.profilePicture) {
      const oldPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'uploads', path.basename(user.profilePicture));
      deleteFile(oldPath);
    }
    user.profilePicture = `/uploads/${req.file.filename}`;
  }

  await user.save();
  const { password: _, ...rest } = user.toObject();
  res.json(rest);
});

// @desc    Delete a user and remove uploaded image
// @route   DELETE /api/users/:id
// @access  Public
export const deleteUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!id.match(/^[0-9a-fA-F]{24}$/)) {
    res.status(400);
    throw new Error('Invalid user ID');
  }
  const user = await User.findById(id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  if (user.profilePicture) {
    const filePath = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', user.profilePicture);
    deleteFile(filePath);
  }
  await user.deleteOne();
  res.json({ message: 'User removed' });
});

// @desc    Toggle user status (activate / deactivate)
// @route   PATCH /api/users/:id/status
// @access  Public
export const toggleStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!id.match(/^[0-9a-fA-F]{24}$/)) {
    res.status(400);
    throw new Error('Invalid user ID');
  }
  const user = await User.findById(id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  user.status = user.status === 'Active' ? 'Inactive' : 'Active';
  await user.save();
  res.json({ status: user.status });
});
