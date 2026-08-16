import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../themes/ThemeProvider';
import { useAuth } from '../context/AuthContext';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Card from '../components/common/Card';

const Login = () => {
  const { theme } = useTheme();
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Small delay for UX
    await new Promise(r => setTimeout(r, 500));

    const success = login(email, password);
    if (success) {
      navigate('/');
    } else {
      setError('Invalid email or password');
    }
    setLoading(false);
  };

  const pageStyle = {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: theme.bgPage,
    padding: theme.space4,
  };

  return (
    <div style={pageStyle}>
      <Card
        bg="bgCard"
        padding="space8"
        radius="radiusXl"
        shadow="shadowLg"
        style={{ width: '100%', maxWidth: '400px' }}
      >
        <div style={{ textAlign: 'center', marginBottom: theme.space6 }}>
          <div style={{
            width: '48px',
            height: '48px',
            background: theme.tan,
            borderRadius: theme.radiusMd,
            margin: '0 auto ' + theme.space4,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 700,
            fontSize: '18px',
            color: theme.primaryNavy,
          }}>
            B
          </div>
          <h2 style={{ fontSize: '22px', fontWeight: 700, color: theme.textPrimary, margin: 0 }}>
            Welcome back
          </h2>
          <p style={{ fontSize: '14px', color: theme.textMuted, marginTop: theme.space2 }}>
            Sign in to your BD Management account
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <Input
            label="Email"
            type="email"
            placeholder="you@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            fullWidth
            required
          />
          <Input
            label="Password"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            fullWidth
            required
          />
          {error && (
            <div style={{
              background: theme.dangerLight,
              color: theme.danger,
              padding: theme.space3,
              borderRadius: theme.radiusMd,
              fontSize: '13px',
              marginBottom: theme.space4,
            }}>
              {error}
            </div>
          )}
          <Button
            type="submit"
            variant="primary"
            size="md"
            fullWidth
            loading={loading}
          >
            Log in
          </Button>
        </form>
      </Card>
    </div>
  );
};

export default Login;