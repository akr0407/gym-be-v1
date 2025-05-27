const { user, role } = require('../models')
const bcrypt = require('bcrypt')
const { generate_token } = require('../utils/generate_jwt')

// LOGIN
exports.login = async (req, res) => {
  const { email, password } = req.body

  try {
    const found_user = await user.findOne({
      where: { email },
      include: { model: role, as: 'role', attributes: ['name'] }
    })

    if (!found_user) {
      return res.status(401).json({ message: 'Email tidak ditemukan' })
    }

    const valid = await bcrypt.compare(password, found_user.password)
    if (!valid) return res.status(401).json({ message: 'Password salah' })

    const token = generate_token(found_user)

    res.json({
      message: 'Login berhasil',
      data: {
        token,
        user: {
          uuid: found_user.uuid,
          name: found_user.name,
          email: found_user.email,
          role: found_user.role?.name
        }
      }
    })
  } catch (err) {
    res.status(500).json({ message: 'Terjadi kesalahan saat login', error: err.message })
  }
}

// REGISTER
exports.register = async (req, res) => {
  const { name, email, password, role_id } = req.body

  try {
    const existing = await user.findOne({ where: { email } })
    if (existing) return res.status(409).json({ message: 'Email sudah digunakan' })

    const hashed = await bcrypt.hash(password, 10)

    const created = await user.create({
      name,
      email,
      password: hashed,
      role_id,
    })

    res.status(201).json({
      message: 'User berhasil didaftarkan',
      data: {
        uuid: created.uuid,
        name: created.name,
        email: created.email,
        role_id: created.role_id
      }
    })
  } catch (err) {
    res.status(500).json({ message: 'Gagal mendaftarkan user', error: err.message })
  }
}

//ME
exports.me = async (req, res) => {
  try {
    const found = await user.findOne({
      where: { uuid: req.user.uuid },
      include: { model: role, as: 'role', attributes: ['name'] }
    })

    if (!found) return res.status(404).json({ message: 'User tidak ditemukan' })

    res.json({
      uuid: found.uuid,
      name: found.name,
      email: found.email,
      role: found.role?.name
    })
  } catch (err) {
    res.status(500).json({ message: 'Gagal mengambil data user', error: err.message })
  }
}

