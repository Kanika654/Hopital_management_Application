const express = require('express');
const { getAllDoctors, getDoctorById, createDoctor, updateDoctor, deleteDoctor } = require('../controllers/doctorController');
const { adminAuth } = require('../middleware/auth');

const router = express.Router();

router.route('/')
  .get(getAllDoctors)
  .post(adminAuth, createDoctor);

router.route('/:id')
  .get(getDoctorById)
  .put(adminAuth, updateDoctor)
  .delete(adminAuth, deleteDoctor);

module.exports = router;