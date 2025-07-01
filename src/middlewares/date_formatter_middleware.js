const { format } = require('date-fns');
const { zonedTimeToUtc } = require('date-fns-tz');

// Fungsi rekursif untuk mencari dan memformat tanggal di dalam objek/array
function formatDatesInObject(data) {
  if (data instanceof Date) {
    // Format tanggal ke dalam string 'yyyy-MM-dd HH:mm:ss'
    // Ini akan menghasilkan format yang sama seperti di database Anda
    return format(data, 'yyyy-MM-dd HH:mm:ss');
  }

  if (Array.isArray(data)) {
    return data.map(formatDatesInObject);
  }

  if (typeof data === 'object' && data !== null) {
    const newObj = {};
    for (const key in data) {
      if (Object.prototype.hasOwnProperty.call(data, key)) {
        newObj[key] = formatDatesInObject(data[key]);
      }
    }
    return newObj;
  }

  return data;
}

// Middleware untuk Express
function date_formatter(req, res, next) {
  // Simpan fungsi 'json' yang asli
  const originalJson = res.json;

  // Ganti fungsi 'json' dengan versi kita sendiri
  res.json = function(body) {
    // Format body sebelum mengirimkannya
    const formattedBody = formatDatesInObject(body);
    // Panggil fungsi 'json' yang asli dengan body yang sudah diformat
    originalJson.call(this, formattedBody);
  };

  next();
}

module.exports = date_formatter;