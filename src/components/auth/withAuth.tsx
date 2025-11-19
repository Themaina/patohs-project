'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, ComponentType } from 'react';
import { Spinner } from 'react-bootstrap';

// This is a Higher-Order Component (HOC) for client-side route protection
const withAuth = <P extends object>(
  WrappedComponent: ComponentType<P>,
  allowedRoles: Array<'ADMIN' | 'INSTRUCTOR' | 'STUDENT'>
) => {
  const AuthComponent = (props: P) => {
    const { user, loading } = useAuth();
    const router = useRouter();

    useEffect(() => {
      if (!loading) {
        if (!user) {
          // If not logged in, redirect to login page
          router.replace('/login');
        } else if (!allowedRoles.includes(user.role)) {
          // If role is not allowed, redirect to a fallback page (e.g., home or their own dashboard)
          router.replace('/'); 
        }
      }
    }, [user, loading, router]);

    // While loading, show a spinner
    if (loading || !user || !allowedRoles.includes(user.role)) {
      return (
        <div className="d-flex justify-content-center align-items-center" style={{ height: '80vh' }}>
          <Spinner animation="border" />
        </div>
      );
    }

    // If authenticated and authorized, render the component
    return <WrappedComponent {...props} />;
  };

  return AuthComponent;
};

export default withAuth;
