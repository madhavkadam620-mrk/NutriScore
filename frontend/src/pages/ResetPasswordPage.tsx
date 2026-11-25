import React, { useState } from 'react';
import { authService } from '../services/auth.service';
import { getApiErrorMessage } from '../services/api.service';
import { Link, useSearchParams } from 'react-router-dom';
import { Lock, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Alert } from '../components/ui/Alert';

export const ResetPasswordPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setIsLoading(true);
    try { await authService.resetPassword(token, password); setIsSuccess(true); }
    catch (err) { setError(getApiErrorMessage(err)); }
    finally { setIsLoading(false); }
  };

  return (
    <div className="flex min-h-[calc(100vh-10rem)] items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-brand-100 text-brand-700">
            <Lock className="h-6 w-6" />
          </div>
          <CardTitle className="text-xl">Set New Password</CardTitle>
          <CardDescription>
            {token
              ? 'Enter your new credentials below to update your password.'
              : 'Password reset interface. In production, this requires an email verification token.'}
          </CardDescription>
        </CardHeader>

        {isSuccess ? (
          <CardContent className="space-y-4">
            <div className="flex flex-col items-center justify-center text-center p-4">
              <CheckCircle2 className="h-10 w-10 text-emerald-600 mb-2" />
              <h3 className="font-semibold text-slate-900">Password Updated</h3>
              <p className="mt-1 text-xs text-slate-500">
                Your password has been updated. Sign in using your new password.
              </p>
            </div>
            <div className="pt-2 text-center">
              <Link to="/login">
                <Button variant="primary" size="sm" className="w-full">
                  Return to Sign In
                </Button>
              </Link>
            </div>
          </CardContent>
        ) : (
          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-4">
              {error && <Alert variant="danger" title="Validation Error">{error}</Alert>}

              <Input
                label="New Password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                helperText="Must contain at least 8 characters with a mix of letters and numbers."
              />

              <Input
                label="Confirm New Password"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </CardContent>

            <CardFooter className="flex flex-col gap-3">
              <Button type="submit" disabled={!token} className="w-full" isLoading={isLoading}>
                Reset Password
              </Button>
              <div className="text-center text-xs text-slate-500">
                <Link to="/login" className="font-semibold text-brand-600 hover:underline inline-flex items-center gap-1">
                  <ArrowLeft className="h-3 w-3" /> Back to Sign In
                </Link>
              </div>
            </CardFooter>
          </form>
        )}
      </Card>
    </div>
  );
};
