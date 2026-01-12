# Medical Appointment Booking System

A full-stack medical appointment booking system built with React, Node.js, Express, and MongoDB.

## Features

### Patient Side
- Home Page
- Patient Registration & Login
- Book Doctor Appointment
- View My Appointments

### Admin Panel
- Add / Edit / Delete Doctors
- View All Appointments
- Manage Patients
- Update Appointment Status (Pending / Approved / Completed)

## Tech Stack

- **Frontend**: React, Redux, Tailwind CSS, React Router
- **Backend**: Node.js, Express.js
- **Database**: MongoDB
- **Authentication**: JWT, bcrypt

## Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB
- Docker (for containerization)

### Setup Instructions

1. Clone the repository:
```bash
git clone <repository-url>
cd medical-appointment-system
```

2. Install backend dependencies:
```bash
cd backend
npm install
```

3. Install frontend dependencies:
```bash
cd ../frontend
npm install
```

4. Create `.env` file in the `backend` directory:
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/medical_appointment_system
JWT_SECRET=your_super_secret_jwt_key_here
```

5. Run the application:
- Backend: `cd backend && npm start`
- Frontend: `cd frontend && npm start`

## Docker Setup

Build and run the application using Docker:

```bash
# Build and run containers
docker-compose up --build

# Or run in detached mode
docker-compose up --build -d
```

The services will be available at:
- Frontend: http://localhost:3000
- Backend: http://localhost:5000
- MongoDB: localhost:27017

## API Endpoints

### Authentication
- POST `/api/auth/register` - Register user
- POST `/api/auth/login` - Login user
- GET `/api/auth/me` - Get current user

### Doctors
- GET `/api/doctors` - Get all doctors
- POST `/api/doctors` - Create doctor (admin only)
- PUT `/api/doctors/:id` - Update doctor (admin only)
- DELETE `/api/doctors/:id` - Delete doctor (admin only)

### Appointments
- POST `/api/appointments` - Book appointment
- GET `/api/appointments` - Get all appointments (admin only)
- GET `/api/appointments/my-appointments` - Get patient's appointments
- PUT `/api/appointments/:id` - Update appointment status (admin only)
- DELETE `/api/appointments/:id` - Cancel appointment

### Patients
- GET `/api/patients` - Get all patients (admin only)
- PUT `/api/patients/:id` - Update patient profile
- DELETE `/api/patients/:id` - Delete patient (admin only)

## Admin Credentials

Default admin user can be created during registration with role "admin".

## Folder Structure

```
medical-appointment-system/
├── backend/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── config/
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── reducers/
│   │   └── store.js
│   └── public/
└── docker-compose.yml
```

## Database Schema

### Users Collection
- name: String
- email: String (unique)
- password: String (hashed)
- role: String (patient/admin)
- phone: String
- dateOfBirth: Date
- gender: String
- createdAt: Date

### Doctors Collection
- name: String
- email: String (unique)
- specialization: String
- phone: String
- address: String
- fee: Number
- bio: String
- experience: Number
- rating: Number
- availableSlots: Array
- isActive: Boolean
- createdAt: Date

### Appointments Collection
- patient: ObjectId (ref to User)
- doctor: ObjectId (ref to Doctor)
- appointmentDate: Date
- appointmentTime: String
- reason: String
- status: String
- consultationFee: Number
- notes: String
- createdAt: Date
- updatedAt: Date