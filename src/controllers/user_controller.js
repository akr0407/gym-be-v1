const db = require('../models')
const { Op } = require('sequelize')

exports.getUnboundUsers = async (req, res) => {
  try {
    const boundUserUUIDs = await db.member.findAll({
      attributes: ['user_uuid'],
      where: { user_uuid: { [Op.ne]: null } }
    })

    const usedUUIDs = boundUserUUIDs.map(m => m.user_uuid)

    const users = await db.user.findAll({
      where: {
        uuid: { [Op.notIn]: usedUUIDs }
      },
      attributes: ['uuid', 'email', 'name']
    })

    res.json({ success: true, data: users })
  } catch (err) {
    res.status(500).json({ message: 'Gagal mengambil user unbound', error: err.message })
  }
}
