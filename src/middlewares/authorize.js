exports.authorize = (roles = []) => {
  return (req, res, next) => {
    console.log('🧠 authorize() - Dibolehkan untuk role:', roles)
    console.log('👤 role dari req.user:', req.user?.role)
    console.log('🆔 uuid dari req.user:', req.user?.uuid)

    if (!roles.includes(req.user?.role)) {
      return res.status(403).json({ message: 'Akses ditolak' })
    }

    next()
  }
}
