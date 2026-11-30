// backend/middleware/validateUser.js
import { body, validationResult } from 'express-validator';

// Validation chain for registration & update (shared)
export const userValidationRules = () => [
  body('fullName').trim().notEmpty().withMessage('Full name is required'),
  body('email').trim().isEmail().withMessage('Valid email required'),
  // Password: required on registration (POST), optional on update (PUT)
  body('password')
    .if((value, { req }) => req.method === 'POST')
    .exists({ checkFalsy: true })
    .withMessage('Password is required')
    .bail()
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters')
    .matches(/[A-Z]/)
    .withMessage('Password must contain an uppercase letter')
    .matches(/[a-z]/)
    .withMessage('Password must contain a lowercase letter')
    .matches(/[0-9]/)
    .withMessage('Password must contain a number')
    .matches(/[^a-zA-Z0-9]/)
    .withMessage('Password must contain a special character'),
  body('mobile')
    .trim()
    .matches(/^\+?[0-9]{7,15}$/)
    .withMessage('Invalid mobile number'),
  body('age')
    .isInt({ min: 13, max: 120 })
    .withMessage('Age must be between 13 and 120'),
  body('dob').isISO8601().toDate().withMessage('Invalid date of birth'),
  body('gender').isIn(['Male', 'Female', 'Other']).withMessage('Gender required'),
  body('country').trim().notEmpty().withMessage('Country required'),
  body('state').trim().notEmpty().withMessage('State required'),
  body('hobbies')
    .custom((value) => {
      if (Array.isArray(value)) return value.length > 0;
      if (typeof value === 'string') return value.split(',').filter(Boolean).length > 0;
      return false;
    })
    .withMessage('At least one hobby required'),
  body('termsAccepted')
    .custom((value) => value === true || value === 'true')
    .withMessage('Terms must be accepted'),
];

export const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: 'Validation error', errors: errors.array() });
  }
  next();
};
