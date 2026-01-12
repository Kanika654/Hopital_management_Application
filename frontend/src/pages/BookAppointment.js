import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { doctorAPI, appointmentAPI } from '../services/api';

const BookAppointment = () => {
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState('');
  const [appointmentDate, setAppointmentDate] = useState('');
  const [appointmentTime, setAppointmentTime] = useState('');
  const [reason, setReason] = useState('');
  const [availableSlots, setAvailableSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errors, setErrors] = useState({});
  
  const { user } = useSelector(state => state.auth);

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const response = await doctorAPI.getAllDoctors();
        setDoctors(response.data);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching doctors:', error);
        setLoading(false);
      }
    };

    fetchDoctors();
  }, []);

  useEffect(() => {
    if (selectedDoctor && appointmentDate) {
      const doctor = doctors.find(d => d._id === selectedDoctor);
      if (doctor) {
        const slots = doctor.availableSlots.filter(slot => 
          slot.date.split('T')[0] === appointmentDate && !slot.booked
        );
        setAvailableSlots(slots.map(slot => slot.time));
      }
    } else {
      setAvailableSlots([]);
    }
  }, [selectedDoctor, appointmentDate, doctors]);

  const validateForm = () => {
    const newErrors = {};
    
    if (!selectedDoctor) newErrors.selectedDoctor = 'Please select a doctor';
    if (!appointmentDate) newErrors.appointmentDate = 'Please select a date';
    if (!appointmentTime) newErrors.appointmentTime = 'Please select a time';
    if (!reason.trim()) newErrors.reason = 'Please enter reason for appointment';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setBookingLoading(true);
    
    try {
      const doctor = doctors.find(d => d._id === selectedDoctor);
      const appointmentData = {
        doctor: selectedDoctor,
        appointmentDate,
        appointmentTime,
        reason,
        consultationFee: doctor.fee
      };
      
      await appointmentAPI.bookAppointment(appointmentData);
      setSuccessMessage('Appointment booked successfully!');
      
      // Reset form
      setSelectedDoctor('');
      setAppointmentDate('');
      setAppointmentTime('');
      setReason('');
    } catch (error) {
      console.error('Error booking appointment:', error);
      setErrors({ general: error.response?.data?.message || 'Failed to book appointment' });
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white shadow overflow-hidden sm:rounded-lg p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">Book Appointment</h1>
          
          {successMessage && (
            <div className="mb-6 bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded">
              {successMessage}
            </div>
          )}
          
          {errors.general && (
            <div className="mb-6 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
              {errors.general}
            </div>
          )}
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="doctor" className="block text-sm font-medium text-gray-700">
                Select Doctor *
              </label>
              <select
                id="doctor"
                value={selectedDoctor}
                onChange={(e) => {
                  setSelectedDoctor(e.target.value);
                  setAppointmentDate('');
                  setAppointmentTime('');
                }}
                className={`mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md ${
                  errors.selectedDoctor ? 'border-red-500' : ''
                }`}
              >
                <option value="">Choose a doctor</option>
                {doctors.map(doctor => (
                  <option key={doctor._id} value={doctor._id}>
                    Dr. {doctor.name} - {doctor.specialization} (${doctor.fee})
                  </option>
                ))}
              </select>
              {errors.selectedDoctor && (
                <p className="mt-1 text-sm text-red-600">{errors.selectedDoctor}</p>
              )}
            </div>
            
            <div>
              <label htmlFor="date" className="block text-sm font-medium text-gray-700">
                Appointment Date *
              </label>
              <input
                type="date"
                id="date"
                value={appointmentDate}
                onChange={(e) => {
                  setAppointmentDate(e.target.value);
                  setAppointmentTime('');
                }}
                min={new Date().toISOString().split('T')[0]}
                className={`mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md ${
                  errors.appointmentDate ? 'border-red-500' : ''
                }`}
              />
              {errors.appointmentDate && (
                <p className="mt-1 text-sm text-red-600">{errors.appointmentDate}</p>
              )}
            </div>
            
            <div>
              <label htmlFor="time" className="block text-sm font-medium text-gray-700">
                Appointment Time *
              </label>
              <select
                id="time"
                value={appointmentTime}
                onChange={(e) => setAppointmentTime(e.target.value)}
                disabled={!appointmentDate || availableSlots.length === 0}
                className={`mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md ${
                  errors.appointmentTime ? 'border-red-500' : ''
                }`}
              >
                <option value="">Select time</option>
                {availableSlots.map(time => (
                  <option key={time} value={time}>{time}</option>
                ))}
              </select>
              {errors.appointmentTime && (
                <p className="mt-1 text-sm text-red-600">{errors.appointmentTime}</p>
              )}
              {!appointmentDate && (
                <p className="mt-1 text-sm text-gray-500">Please select a date first</p>
              )}
              {appointmentDate && availableSlots.length === 0 && (
                <p className="mt-1 text-sm text-gray-500">No available slots for this date</p>
              )}
            </div>
            
            <div>
              <label htmlFor="reason" className="block text-sm font-medium text-gray-700">
                Reason for Appointment *
              </label>
              <textarea
                id="reason"
                rows={4}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className={`mt-1 block w-full px-3 py-2 border border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md ${
                  errors.reason ? 'border-red-500' : ''
                }`}
                placeholder="Describe the reason for your appointment..."
              ></textarea>
              {errors.reason && (
                <p className="mt-1 text-sm text-red-600">{errors.reason}</p>
              )}
            </div>
            
            <div className="flex items-center justify-between">
              <button
                type="submit"
                disabled={bookingLoading}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
              >
                {bookingLoading ? 'Booking...' : 'Book Appointment'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default BookAppointment;