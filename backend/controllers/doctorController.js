const Doctor = require('../models/Doctor');
const Joi = require('joi');

// Get all doctors
const getAllDoctors = async (req, res) => {
  try {
    const doctors = await Doctor.find({ isActive: true }).sort({ createdAt: -1 });
    res.json(doctors);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get doctor by ID
const getDoctorById = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }
    res.json(doctor);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Create a new doctor (admin only)
const createDoctor = async (req, res) => {
  try {
    // Validation schema
    const schema = Joi.object({
      name: Joi.string().min(2).max(100).required(),
      email: Joi.string().email().required(),
      specialization: Joi.string().required(),
      phone: Joi.string().required(),
      address: Joi.string().required(),
      fee: Joi.number().min(0).required(),
      bio: Joi.string().max(500).optional(),
      experience: Joi.number().min(0).optional()
    });

    const { error } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    const { name, email, specialization, phone, address, fee, bio, experience } = req.body;

    // Check if doctor with this email already exists
    const existingDoctor = await Doctor.findOne({ email });
    if (existingDoctor) {
      return res.status(400).json({ message: 'Doctor with this email already exists' });
    }

    const doctor = new Doctor({
      name,
      email,
      specialization,
      phone,
      address,
      fee,
      bio,
      experience
    });

    await doctor.save();

    res.status(201).json({
      message: 'Doctor created successfully',
      doctor
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update doctor (admin only)
const updateDoctor = async (req, res) => {
  try {
    // Validation schema
    const schema = Joi.object({
      name: Joi.string().min(2).max(100),
      email: Joi.string().email(),
      specialization: Joi.string(),
      phone: Joi.string(),
      address: Joi.string(),
      fee: Joi.number().min(0),
      bio: Joi.string().max(500),
      experience: Joi.number().min(0),
      isActive: Joi.boolean()
    }).min(1); // At least one field must be provided

    const { error } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    const doctor = await Doctor.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    res.json({
      message: 'Doctor updated successfully',
      doctor
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete doctor (admin only)
const deleteDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.findByIdAndDelete(req.params.id);

    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    res.json({ message: 'Doctor deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  getAllDoctors,
  getDoctorById,
  createDoctor,
  updateDoctor,
  deleteDoctor
};