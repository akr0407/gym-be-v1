function error_handler(err, req, res, next) {
    console.error('[ERROR]', err);
  
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: err.message || 'Unknown error'
    });
  }
  
  module.exports = { error_handler };
  