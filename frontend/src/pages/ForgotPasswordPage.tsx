import React, { useState } from 'react';
import { authService } from '../services/auth.service';
import { getApiErrorMessage } from '../services/api.service';
import { Link } from 'react-router-dom';
import { KeyRound, ArrowLeft, Mail } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Alert } from '../components/ui/Alert';

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [error, setError] = useState('');
  const [resetToken, setResetToken] = useState('');
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setIsLoading(true);
    setError('');
    try {
      const result = await authService.forgotPassword(email);
      setResetToken(result.detail?.startsWith('Reset token generated: ') ? result.detail.split(': ')[1] : '');
      setSubmitted(true);
    } catch (err) { setError(getApiErrorMessage(err)); } finally { setIsLoading(false); }
  };

  return (
    <div className="flex min-h-[calc(100vh-10rem)] items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-brand-100 text-brand-700">
            <KeyRound className="h-6 w-6" />
          </div>
          <CardTitle className="text-xl">Forgot Password</CardTitle>
          <CardDescription>
            Enter your account email address. When connected to the backend, an encrypted recovery token link will be issued.
          </CardDescription>
        </CardHeader>

        {submitted ? (
          <CardContent className="space-y-4">
            <Alert variant="info" title="Reset Request Submitted">
              Local recovery request processed. Email delivery is not configured.
            </Alert>
            {resetToken && <Link className="text-brand-600 underline" to={`/reset-password?token=${encodeURIComponent(resetToken)}`}>Open local password reset</Link>}
            <div className="pt-2 text-center">
              <Link to="/login">
                <Button variant="outline" size="sm" leftIcon={<ArrowLeft className="h-4 w-4" />}>
                  Back to Sign In
                </Button>
              </Link>
            </div>
          </CardContent>
        ) : (
          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-4">
              {error && <Alert variant="danger">{error}</Alert>}
              <Input
                label="Email Address"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                required
                leftIcon={<Mail className="h-4 w-4 text-slate-400" />}
                helperText="Must match your registered NutriScan AI email."
              />
            </CardContent>

            <CardFooter className="flex flex-col gap-3">
              <Button type="submit" className="w-full" isLoading={isLoading}>
                Request Recovery Link
              </Button>
              <div className="text-center text-xs text-slate-500">
                Remember your password?{' '}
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
