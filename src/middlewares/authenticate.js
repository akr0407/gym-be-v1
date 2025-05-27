const jwt = require('jsonwebtoken')
const db = require('../models')

module.exports = async function authenticate(req, res, next) {
  const authHeader = req.headers.authorization
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Token tidak ditemukan' })
  }

  const token = authHeader.split(' ')[1]

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET)

    const user = await db.user.findOne({
      where: { uuid: payload.uuid },
      include: {
        model: db.role,
        as: 'role',
        attributes: ['name']
      }
    })

    if (!user) return res.status(401).json({ message: 'User tidak ditemukan' })

    req.user = {
      uuid: user.uuid,
      role: user.role?.name
    }

    next()
  } catch (err) {
    return res.status(401).json({ message: 'Token tidak valid', error: err.message })
  }
}
