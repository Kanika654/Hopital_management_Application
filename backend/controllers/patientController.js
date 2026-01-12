const User = require('../models/User');
const Joi = require('joi');

// Get all patients (admin only)
const getAllPatients = async (req, res) => {
  try {
    const patients = await User.find({ role: 'patient' }).sort({ createdAt: -1 });
    res.json(patients);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get patient by ID (admin only)
const getPatientById = async (req, res) => {
  try {
    const patient = await User.findById(req.params.id).select('-password');
    if (!patient || patient.role !== 'patient') {
      return res.status(404).json({ message: 'Patient not found' });
    }
    res.json(patient);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update patient profile
const updatePatientProfile = async (req, res) => {
  try {
    // Validation schema
    const schema = Joi.object({
      name: Joi.string().min(2).max(50),
      phone: Joi.string(),
      dateOfBirth: Joi.date(),
      gender: Joi.string().valid('Male', 'Female', 'Other')
    }).min(1); // At least one field must be provided

    const { error } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    // Only allow patients to update their own profiles
    if (req.params.id !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const patient = await User.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).select('-password');

    if (!patient || patient.role !== 'patient') {
      return res.status(404).json({ message: 'Patient not found' });
    }

    res.json({
      message: 'Patient profile updated successfully',
      patient
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete patient (admin only)
const deletePatient = async (req, res) => {
  try {
    const patient = await User.findByIdAndDelete(req.params.id);

    if (!patient || patient.role !== 'patient') {
      return res.status(404).json({ message: 'Patient not found' });
    }

    res.json({ message: 'Patient deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  getAllPatients,
  getPatientById,
  updatePatientProfile,
  deletePatient
};