import React, { useState } from 'react';
import { authService } from '../services/auth.service';
import { getApiErrorMessage } from '../services/api.service';
import { Link, useSearchParams } from 'react-router-dom';
import { MailCheck, ArrowRight, RefreshCw } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Alert } from '../components/ui/Alert';

export const VerifyEmailPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';

  const [isVerifying, setIsVerifying] = useState(false);
  const [isDone, setIsDone] = useState(false);

  const [error, setError] = useState('');
  const handleManualVerify = async () => {
    setIsVerifying(true);
    setError('');
    try { await authService.verifyEmail(token); setIsDone(true); }
    catch (err) { setError(getApiErrorMessage(err)); }
    finally { setIsVerifying(false); }
  };

  return (
    <div className="flex min-h-[calc(100vh-10rem)] items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-brand-100 text-brand-700">
            <MailCheck className="h-6 w-6" />
          </div>
          <CardTitle className="text-xl">Email Verification</CardTitle>
          <CardDescription>
            Confirm your email address to complete registration and enable personalized health alerts.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {token ? (
            <div className="rounded-lg bg-slate-50 p-3 border border-slate-200">
              <span className="text-2xs font-semibold uppercase text-slate-400">Incoming Token:</span>
              <p className="font-mono text-xs text-slate-700 break-all">{token}</p>
            </div>
          ) : (
            <Alert variant="info" title="Verification Link Required">
              No verification token was detected in the URL query string. Use the verification link provided during local registration.
            </Alert>
          )}

          {error && <Alert variant="danger">{error}</Alert>}
          {isDone ? (
            <Alert variant="success" title="Email Verified">
              Your email verification has been recorded in the database.
            </Alert>
          ) : (
            <div className="pt-2 text-center">
              <Button
                variant="outline"
                size="sm"
                onClick={handleManualVerify}
                disabled={!token}
                isLoading={isVerifying}
                leftIcon={<RefreshCw className="h-4 w-4" />}
              >
                Validate Verification Token
              </Button>
            </div>
          )}
        </CardContent>

        <CardFooter className="flex flex-col gap-3">
          <Link to="/login" className="w-full">
            <Button variant="primary" className="w-full" rightIcon={<ArrowRight className="h-4 w-4" />}>
              Proceed to Sign In
            </Button>
          </Link>
          <div className="text-center text-xs text-slate-500">
            Need a new verification link?{' '}
            <Link to="/register" className="font-semibold text-brand-600 hover:underline">
              Re-register
            </Link>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
};
