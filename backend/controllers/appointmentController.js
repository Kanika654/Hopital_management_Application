const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const User = require('../models/User');
const Joi = require('joi');

// Book an appointment
const bookAppointment = async (req, res) => {
  try {
    // Validation schema
    const schema = Joi.object({
      doctor: Joi.string().required(), // Doctor ID
      appointmentDate: Joi.date().required(),
      appointmentTime: Joi.string().required(), // Format: "HH:MM"
      reason: Joi.string().max(500).required(),

    });

    const { error } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    const { doctor, appointmentDate, appointmentTime, reason } = req.body;

    // Check if doctor exists
    const doctorExists = await Doctor.findById(doctor);
    if (!doctorExists) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    // Check if slot is available
    const slotIndex = doctorExists.availableSlots.findIndex(
      slot => slot.date.toISOString().split('T')[0] === new Date(appointmentDate).toISOString().split('T')[0] &&
        slot.time === appointmentTime &&
        !slot.booked
    );

    if (slotIndex === -1) {
      return res.status(400).json({ message: 'Selected time slot is not available' });
    }

    // Create appointment
    const appointment = new Appointment({
      patient: req.user._id, // From auth middleware
      doctor,
      appointmentDate,
      appointmentTime,
      reason,
      consultationFee: doctorExists.fee
    });

    await appointment.save();

    // Mark the slot as booked
    doctorExists.availableSlots[slotIndex].booked = true;
    await doctorExists.save();

    res.status(201).json({
      message: 'Appointment booked successfully',
      appointment
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get appointments for a patient
const getPatientAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({ patient: req.user._id })
      .populate('doctor', 'name specialization fee')
      .populate('patient', 'name email')
      .sort({ createdAt: -1 });

    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get all appointments (admin only)
const getAllAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find()
      .populate('doctor', 'name specialization')
      .populate('patient', 'name email')
      .sort({ createdAt: -1 });

    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update appointment status (admin only)
const updateAppointmentStatus = async (req, res) => {
  try {
    // Validation schema
    const schema = Joi.object({
      status: Joi.string().valid('pending', 'approved', 'completed', 'cancelled').required()
    });

    const { error } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    const { status } = req.body;

    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    )
      .populate('doctor', 'name specialization')
      .populate('patient', 'name email');

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    res.json({
      message: 'Appointment status updated successfully',
      appointment
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get appointment by ID
const getAppointmentById = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('doctor', 'name specialization fee')
      .populate('patient', 'name email');

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    res.json(appointment);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Cancel appointment
const cancelAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    // Only patient who booked or admin can cancel
    if (appointment.patient.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Update status to cancelled
    appointment.status = 'cancelled';
    await appointment.save();

    // Free up the slot in doctor's schedule
    const doctor = await Doctor.findById(appointment.doctor);
    if (doctor) {
      const slotIndex = doctor.availableSlots.findIndex(
        slot => slot.date.toISOString().split('T')[0] === appointment.appointmentDate.toISOString().split('T')[0] &&
          slot.time === appointment.appointmentTime
      );

      if (slotIndex !== -1) {
        doctor.availableSlots[slotIndex].booked = false;
        await doctor.save();
      }
    }

    res.json({
      message: 'Appointment cancelled successfully',
      appointment
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  bookAppointment,
  getPatientAppointments,
  getAllAppointments,
  updateAppointmentStatus,
  getAppointmentById,
  cancelAppointment
};