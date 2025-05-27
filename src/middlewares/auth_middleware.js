const jwt = require('jsonwebtoken')

exports.authenticate = (req, res, next) => {
  const auth_header = req.headers.authorization
  const token = auth_header && auth_header.split(' ')[1]

  if (!token) return res.status(401).json({ message: 'Token tidak ditemukan' })

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    req.user = decoded
    next()
  } catch (err) {
    res.status(403).json({ message: 'Token tidak valid' })
  }
}
