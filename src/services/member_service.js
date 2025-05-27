const db = require('../models')
const { Op } = require('sequelize')

exports.list = async (query) => {
  const { search, page = 1, limit = 10 } = query
  const offset = (page - 1) * limit

  const where = search ? {
    name: { [Op.like]: `%${search}%` }
  } : {}

  const result = await db.member.findAndCountAll({
    where,
    offset: parseInt(offset),
    limit: parseInt(limit),
    include: [{ model: db.user, as: 'user', attributes: ['uuid', 'email'] }]
  })

  return result
}

exports.create = async (payload) => {
  return db.member.create(payload)
}

exports.update = async (uuid, payload) => {
  const member = await db.member.findOne({ where: { uuid } })
  if (!member) throw new Error('Member tidak ditemukan')
  return member.update(payload)
}

exports.remove = async (uuid) => {
  const member = await db.member.findOne({ where: { uuid } })
  if (!member) throw new Error('Member tidak ditemukan')
  return member.destroy()
}

exports.find = async (uuid) => {
    return db.member.findOne({ where: { uuid } })
}

exports.isUserBound = async (user_uuid) => {
    const count = await db.member.count({ where: { user_uuid } })
    return count > 0
}