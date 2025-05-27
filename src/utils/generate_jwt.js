const jwt = require('jsonwebtoken')

exports.generate_token = (user) => {
  return jwt.sign(
    {
      uuid: user.uuid,         // ⬅️ WAJIB ada
      role: user.role?.name    // untuk CASL frontend
    },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  )
}
