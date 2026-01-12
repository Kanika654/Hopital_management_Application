const express = require('express');
const { bookAppointment, getPatientAppointments, getAllAppointments, updateAppointmentStatus, getAppointmentById, cancelAppointment } = require('../controllers/appointmentController');
const { auth, adminAuth } = require('../middleware/auth');

const router = express.Router();

router.route('/')
  .post(auth, bookAppointment)
  .get(adminAuth, getAllAppointments);

router.get('/my-appointments', auth, getPatientAppointments);

router.route('/:id')
  .get(auth, getAppointmentById)
  .put(adminAuth, updateAppointmentStatus)
  .delete(auth, cancelAppointment);

module.exports = router;