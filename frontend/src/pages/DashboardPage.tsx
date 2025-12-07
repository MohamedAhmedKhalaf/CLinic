import React from 'react';
import { useAuth } from '../context/AuthContext';
import PatientDashboard from './patient/PatientDashboard';
import DoctorDashboard from './doctor/DoctorDashboard';
import AdminDashboard from './admin/AdminDashboard';
import { Navigate } from 'react-router-dom';

const DashboardPage: React.FC = () => {
  const { role } = useAuth();

  if (role === 'Patient') {
    return <PatientDashboard />;
  }

  if (role === 'Doctor') {
    return <DoctorDashboard />;
  }

  if (role === 'Admin') {
    return <AdminDashboard />;
  }

  return <Navigate to="/login" />;
};

export default DashboardPage;