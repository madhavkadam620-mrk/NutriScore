import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus, ArrowRight } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Alert } from '../components/ui/Alert';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types/auth.types';

export const RegisterPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('consumer');
  const [error, setError] = useState<string | null>(null);
  const [verificationToken, setVerificationToken] = useState('');
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const { register, isLoading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    try {
      const response = await register({
        full_name: name,
        email,
        password,
        role,
      });
      setVerificationToken(response.detail?.split(': ')[1] || '');
      setSuccessMsg(response.message || 'Registration successful! Verification token generated.');
    } catch (err: any) {
      let msg = 'Registration failed. Please check inputs.';
    if (err.response?.data?.detail) {
      const detail = err.response.data.detail;
      if (typeof detail === 'string') {
        msg = detail;
      } else if (Array.isArray(detail)) {
        msg = detail.map((d: any) => d.msg ?? JSON.stringify(d)).join('; ');
      } else if (typeof detail === 'object') {
        msg = JSON.stringify(detail);
      }
    } else if (err.message) {
      msg = `Network error: ${err.message}`;
    }
      setError(msg);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-10rem)] items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-brand-100 text-brand-700">
            <UserPlus className="h-6 w-6" />
          </div>
          <CardTitle className="text-xl">Create your Account</CardTitle>
          <CardDescription>
            Join NutriScan AI for personalized dietary alerts and allergen tracking.
          </CardDescription>
        </CardHeader>

        {successMsg ? (
          <CardContent className="space-y-4">
            <Alert variant="success" title="Account Created">
              {successMsg}
              {verificationToken && <Link className="block underline" to={`/verify-email?token=${encodeURIComponent(verificationToken)}`}>Verify email locally</Link>}
            </Alert>
            <div className="pt-2">
              <Button
                variant="primary"
                className="w-full"
                onClick={() => navigate('/login')}
                rightIcon={<ArrowRight className="h-4 w-4" />}
              >
                Continue to Sign In
              </Button>
            </div>
          </CardContent>
        ) : (
          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-4">
              {error && <Alert variant="danger" title="Registration Error">{error}</Alert>}

              <Input
                label="Full Name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Dr. Alex Rivera"
                required
              />
              <Input
                label="Email Address"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="alex@example.com"
                required
              />
              <Input
                label="Password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                helperText="At least 8 characters with letters and numbers."
              />

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Account Purpose
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 shadow-xs focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
                >
                  <option value="consumer">Consumer (Standard Health Access)</option>
                  <option value="researcher">Researcher (Academic / Extended Metrics)</option>
                </select>
              </div>
            </CardContent>

            <CardFooter className="flex flex-col gap-3">
              <Button
                type="submit"
                className="w-full"
                isLoading={isLoading}
                rightIcon={<ArrowRight className="h-4 w-4" />}
              >
                Register Account
              </Button>
              <div className="text-center text-xs text-slate-500">
                Already have an account?{' '}
                <Link to="/login" className="font-semibold text-brand-600 hover:underline">
                  Sign in
                </Link>
              </div>
            </CardFooter>
          </form>
        )}
      </Card>
    </div>
  );
};
