function errorHandler(err, req, res, next) {
    // Zod validation error
    if (err.name === "ZodError") {
      return res.status(400).json({
        error: "Validation error",
        details: err.errors,
      });
    }
  
    console.error(err);
    res.status(500).json({ error: "Internal Server Error", message: err.message });
  }
  
  module.exports = errorHandler;