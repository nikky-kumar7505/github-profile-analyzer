const router = require("express").Router();
const {
  analyzeProfile,
  getAllProfiles,
  getSingleProfile,
} = require("../controllers/profileController");

// 1) Analyze + store (username in BODY)
router.post("/profiles", analyzeProfile);

// 2) Fetch all analyzed profiles (from DB)
router.get("/profiles", getAllProfiles);

// 3) Fetch single profile (from DB)
router.get("/profiles/:username", getSingleProfile);

module.exports = router;