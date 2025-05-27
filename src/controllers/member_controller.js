const service = require('../services/member_service')
const { validationResult } = require('express-validator')

exports.index = async (req, res) => {
  const data = await service.list(req.query)
  res.json({ success: true, data })
}

exports.show = async (req, res) => {
  const data = await service.find(req.params.uuid)
  if (!data) return res.status(404).json({ message: 'Member tidak ditemukan' })
  res.json({ success: true, data })
}

exports.store = async (req, res) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) return res.status(422).json({ errors: errors.array() })

  const data = await service.create(req.body)
  res.status(201).json({ success: true, data })
}

exports.update = async (req, res) => {
  const data = await service.update(req.params.uuid, req.body)
  res.json({ success: true, data })
}

exports.destroy = async (req, res) => {
  await service.remove(req.params.uuid)
  res.json({ success: true, message: 'Member dihapus' })
}

exports.bindUser = async (req, res) => {
    const user_uuid = req.body?.user_uuid
    const member_uuid = req.params?.uuid
  
    if (!user_uuid) {
      return res.status(400).json({ message: 'user_uuid wajib dikirim' })
    }
  
    try {
      // ✅ Cek apakah member dengan UUID tersebut ada
      const member = await service.find(member_uuid)
      if (!member) {
        return res.status(404).json({ message: 'Member tidak ditemukan' })
      }
  
      // ✅ Cek apakah user sudah terhubung ke member lain
      const isBound = await service.isUserBound(user_uuid)
      if (isBound) {
        return res.status(400).json({ message: 'User sudah terhubung ke member lain' })
      }
  
      // ✅ Simpan binding
      member.user_uuid = user_uuid
      await member.save()
  
      return res.json({
        success: true,
        message: 'User berhasil di-bind ke member',
        data: member
      })
    } catch (err) {
      return res.status(500).json({
        success: false,
        message: 'Gagal melakukan binding',
        error: err.message
      })
    }
  }

  