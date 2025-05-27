const { body } = require('express-validator')

exports.memberRules = [
  body('name').notEmpty().withMessage('Nama wajib diisi'),
  body('gender').isIn(['male', 'female']).withMessage('Gender tidak valid'),
  body('email').isEmail().optional({ nullable: true }),
  body('status').isIn(['active', 'pending', 'expired', 'suspended']).optional(),
]
