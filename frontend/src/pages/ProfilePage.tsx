import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Alert } from '../components/ui/Alert';
import { useAuth } from '../context/AuthContext';

export const ProfilePage: React.FC = () => {
  const { user, updateProfile } = useAuth();
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveSuccess(false);
    try {
      await updateProfile({ full_name: fullName });
      setSaveSuccess(true);
      setIsEditing(false);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div>
        <h1 className="font-heading text-2xl font-bold text-slate-900">User Health Profile</h1>
        <p className="mt-1 text-sm text-slate-500">
          Personal dietary requirements, active allergens, and chronic condition risk filters.
        </p>
      </div>

      {saveSuccess && (
        <Alert variant="success" title="Profile Updated">
          Your personal information was successfully updated.
        </Alert>
      )}

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-100 text-brand-700 font-bold text-lg">
                {user?.full_name?.charAt(0) || 'U'}
              </div>
              <div>
                <CardTitle>{user?.full_name || 'Dr. Jane Doe'}</CardTitle>
                <p className="text-xs text-slate-500">{user?.email} • Role: {user?.role}</p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsEditing(!isEditing)}
            >
              {isEditing ? 'Cancel' : 'Edit Name'}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-6 pt-2">
          {isEditing && (
            <form onSubmit={handleSaveProfile} className="rounded-lg bg-slate-50 p-4 border border-slate-200 space-y-3">
              <Input
                label="Full Name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
              <div className="flex justify-end gap-2">
                <Button type="submit" size="sm" isLoading={isSaving}>
                  Save Changes
                </Button>
              </div>
            </form>
          )}

          <div>
            <h4 className="text-xs font-semibold uppercase text-slate-500 tracking-wider mb-2">
              Allergen Sensitivities (Strict Filtering)
            </h4>
            <div className="flex flex-wrap gap-2">
              <Badge variant="danger">Peanuts (Strict)</Badge>
              <Badge variant="warning">Tree Nuts (Traces)</Badge>
              <Badge variant="default">Gluten (Safe)</Badge>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase text-slate-500 tracking-wider mb-2">
              Dietary Lifestyle Constraints
            </h4>
            <div className="flex flex-wrap gap-2">
              <Badge variant="brand">Vegetarian</Badge>
              <Badge variant="info">Low Sodium Target</Badge>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase text-slate-500 tracking-wider mb-2">
              Targeted Chronic Conditions
            </h4>
            <div className="flex flex-wrap gap-2">
              <Badge variant="warning">Hypertension Rule (FSSAI Salt Screening)</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
