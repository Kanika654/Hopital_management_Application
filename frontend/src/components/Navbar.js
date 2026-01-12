import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../reducers/authSlice';

const Navbar = () => {
  const { user, isAuthenticated } = useSelector(state => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/');
  };

  return (
    <nav className="bg-blue-600 text-white shadow-lg">
      <div className="container mx-auto px-4 py-3">
        <div className="flex justify-between items-center">
          <Link to="/" className="text-xl font-bold">MediBook</Link>
          
          <div className="flex items-center space-x-4">
            {isAuthenticated ? (
              <>
                <span className="hidden md:inline">Welcome, {user?.name}</span>
                
                {user?.role === 'patient' && (
                  <>
                    <Link to="/book-appointment" className="hover:bg-blue-700 px-3 py-2 rounded transition">
                      Book Appointment
                    </Link>
                    <Link to="/my-appointments" className="hover:bg-blue-700 px-3 py-2 rounded transition">
                      My Appointments
                    </Link>
                  </>
                )}
                
                {user?.role === 'admin' && (
                  <div className="relative group">
                    <button className="hover:bg-blue-700 px-3 py-2 rounded transition">
                      Admin Panel
                    </button>
                    <div className="absolute hidden group-hover:block bg-white text-gray-800 mt-1 w-48 rounded shadow-lg z-10">
                      <Link to="/admin/dashboard" className="block px-4 py-2 hover:bg-gray-100">Dashboard</Link>
                      <Link to="/admin/doctors" className="block px-4 py-2 hover:bg-gray-100">Manage Doctors</Link>
                      <Link to="/admin/appointments" className="block px-4 py-2 hover:bg-gray-100">Appointments</Link>
                      <Link to="/admin/patients" className="block px-4 py-2 hover:bg-gray-100">Manage Patients</Link>
                    </div>
                  </div>
                )}
                
                <button 
                  onClick={handleLogout}
                  className="bg-red-500 hover:bg-red-600 px-3 py-2 rounded transition"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="hover:bg-blue-700 px-3 py-2 rounded transition">
                  Login
                </Link>
                <Link to="/register" className="bg-blue-700 hover:bg-blue-800 px-3 py-2 rounded transition">
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;