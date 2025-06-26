const { finances } = require('../models');

/**
 * Ambil setting sistem dari tabel `finances`
 * @returns {Promise<object>} data setting (atau object kosong jika tidak ada)
 */
async function getSystemSetting() {
  const setting = await finances.findOne({
    order: [['updated_at', 'DESC']]
  });

  return setting ? setting.toJSON() : {};
}

module.exports = {
  getSystemSetting
};
