'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Container, Row, Col, Card, Form, Button, Alert } from 'react-bootstrap';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import api from '@/services/api';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [loginImage, setLoginImage] = useState<string | null>(null);
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login } = useAuth();

  // Check for registration success
  useEffect(() => {
    if (searchParams.get('registered') === 'true') {
      setSuccess('Registration successful! Please log in.');
    }
  }, [searchParams]);

  // Fetch the active login screen image
  useEffect(() => {
    const fetchLoginImage = async () => {
      try {
        const response = await api.get('/login-screen-images/active');
        if (response.data) {
          setLoginImage(response.data.imageUrl);
        }
      } catch (error) {
        console.error('Error fetching login screen image:', error);
      }
    };

    fetchLoginImage();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await api.post('/auth/login', { email, password });
      const { token, ...raw } = response.data;
      // Normalize user shape from backend (_id vs id)
      const normalizedUser = {
        id: (raw as any).id || (raw as any)._id,
        name: (raw as any).name,
        email: (raw as any).email,
        role: (raw as any).role,
      } as any;
      login(normalizedUser, token);

      // Redirect based on role
      if (normalizedUser.role === 'ADMIN') {
        router.push('/admin/dashboard');
      } else if (normalizedUser.role === 'INSTRUCTOR') {
        router.push('/instructor/dashboard');
      } else {
        router.push('/student/dashboard');
      }
    } catch (error: any) {
      console.error('Login error:', error);
      setError(error.response?.data?.message || 'Failed to log in. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center">
      <Container>
        <Row className="justify-content-center">
          <Col md={8} lg={6} xl={5}>
            <Card className="shadow-sm">
              <Row className="g-0">
                {/* Login Form Column */}
                <Col md={6} className="p-4">
                  <Card.Body>
                    <div className="text-center mb-4">
                      <h2>Welcome Back</h2>
                      <p className="text-muted">Please sign in to continue</p>
                    </div>
                    
                    {error && <Alert variant="danger" onClose={() => setError('')} dismissible>{error}</Alert>}
                    {success && <Alert variant="success" onClose={() => setSuccess('')} dismissible>{success}</Alert>}
                    
                    <Form onSubmit={handleSubmit}>
                      <Form.Group className="mb-3" controlId="email">
                        <Form.Label>Email address</Form.Label>
                        <Form.Control
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          required
                          placeholder="Enter your email"
                        />
                      </Form.Group>

                      <Form.Group className="mb-4" controlId="password">
                        <Form.Label>Password</Form.Label>
                        <Form.Control
                          type="password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          required
                          placeholder="Enter your password"
                        />
                      </Form.Group>

                      <Button 
                        variant="primary" 
                        type="submit" 
                        className="w-100 mb-3" 
                        disabled={loading}
                      >
                        {loading ? 'Signing in...' : 'Sign In'}
                      </Button>

                      <div className="text-center">
                        <Link href="/forgot-password" className="text-decoration-none small me-3">
                          Forgot password?
                        </Link>
                        <Link href="/register" className="text-decoration-none small">
                          Create an account
                        </Link>
                      </div>
                    </Form>
                  </Card.Body>
                </Col>
                
                {/* Image Column */}
                <Col 
                  md={6} 
                  className="d-none d-md-block p-0"
                  style={{
                    backgroundImage: loginImage ? `url(${loginImage})` : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    position: 'relative',
                    minHeight: '500px'
                  }}
                >
                  <div 
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      background: 'rgba(0,0,0,0.5)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '2rem',
                      color: 'white',
                      textAlign: 'center'
                    }}
                  >
                    <div>
                      <h2 className="mb-3">EduPlatform</h2>
                      <p className="mb-0">Empowering Education Through Technology</p>
                    </div>
                  </div>
                </Col>
              </Row>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
}
