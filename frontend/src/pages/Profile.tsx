import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { EmptyState } from '../components/common/EmptyState';

const Profile: React.FC = () => {
  const { user } = useAuth();

  if (!user?.employee) {
    return (
      <EmptyState
        title="No employee profile linked"
        description="This account is not linked to an employee record."
      />
    );
  }

  return <Navigate to={`/employees/${user.employee._id}`} replace />;
};

export default Profile;
