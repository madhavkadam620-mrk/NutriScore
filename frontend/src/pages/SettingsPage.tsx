import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Alert } from '../components/ui/Alert';
import { authService } from '../services/auth.service';

export const SettingsPage: React.FC = () => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);

    if (newPassword.length < 8) {
      setStatusMsg({ type: 'danger', text: 'New password must be at least 8 characters long.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setStatusMsg({ type: 'danger', text: 'New passwords do not match.' });
      return;
    }

    setIsLoading(true);
    try {
      await authService.changePassword(currentPassword, newPassword);
      setStatusMsg({ type: 'success', text: 'Password successfully updated.' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      const msg = err.response?.data?.detail || 'Failed to change password.';
      setStatusMsg({ type: 'danger', text: msg });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div>
        <h1 className="font-heading text-2xl font-bold text-slate-900">Application Settings</h1>
        <p className="mt-1 text-sm text-slate-500">
          Configure security credentials, unit conventions, and account preferences.
        </p>
      </div>

      <div className="space-y-6">
        {/* Security & Password Change */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Change Password</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {statusMsg && (
              <Alert variant={statusMsg.type} title={statusMsg.type === 'success' ? 'Success' : 'Error'}>
                {statusMsg.text}
              </Alert>
            )}

            <form onSubmit={handleChangePassword} className="space-y-4 max-w-md">
              <Input
                label="Current Password"
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
              <Input
                label="New Password"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••"
                required
                helperText="Minimum 8 characters."
              />
              <Input
                label="Confirm New Password"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
              <Button type="submit" size="sm" isLoading={isLoading}>
                Update Password
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Measurement Standards */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Measurement System</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <div>
                <div className="font-medium text-slate-900">Metric Standard (g, mg, ml, kcal)</div>
                <div className="text-xs text-slate-500">Default for Nutri-Score European and FSSAI standards.</div>
              </div>
              <input type="radio" checked readOnly className="text-brand-600 focus:ring-brand-500" />
            </div>
          </CardContent>
        </Card>

        {/* Session & Privacy */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Session Architecture</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <div>
                <div className="font-medium text-slate-900">SameSite HttpOnly Authentication Cookie</div>
                <div className="text-xs text-slate-500">Dual-token architecture with in-memory JWT access token and rotated refresh cookies.</div>
              </div>
              <span className="text-xs font-semibold text-emerald-600">Active</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
