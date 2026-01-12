const express = require('express');
const { getAllPatients, getPatientById, updatePatientProfile, deletePatient } = require('../controllers/patientController');
const { auth, adminAuth } = require('../middleware/auth');

const router = express.Router();

router.route('/')
  .get(adminAuth, getAllPatients);

router.route('/:id')
  .get(adminAuth, getPatientById)
  .put(auth, updatePatientProfile)
  .delete(adminAuth, deletePatient);

module.exports = router;