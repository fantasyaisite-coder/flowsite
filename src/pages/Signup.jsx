import { Navigate } from 'react-router-dom';

// Sign-up is handled by the tabbed auth screen.
export default function Signup() {
  return <Navigate to="/login" replace />;
}
