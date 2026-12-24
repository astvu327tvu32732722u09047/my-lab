import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, UserPlus } from 'lucide-react';
import { AppLayout } from '../../layouts/AppLayout';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { userService } from '../../services/userService';
import { extractApiError } from '../../services/apiClient';
import { useToast } from '../../store/ToastContext';

export const AddNewUserPage: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [age, setAge] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const next: Record<string, string> = {};
    if (!fullName.trim()) next.fullName = 'Full name is required';
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Valid email address is required';
    }
    if (password.trim().length < 6) next.password = 'Password must be at least 6 characters';
    const parsedAge = Number(age);
    if (!age.trim() || Number.isNaN(parsedAge) || parsedAge < 0 || !Number.isInteger(parsedAge)) {
      next.age = 'Valid non-negative age is required';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const res = await userService.createUser({
        full_name: fullName.trim(),
        email: email.trim(),
        password: password.trim(),
        age: Number(age),
        is_active: isActive,
      });
      if (res.status === 'success') {
        showToast('User added successfully!', 'success');
        navigate('/admin/users');
      } else {
        showToast(res.message || 'Failed to add user', 'error');
      }
    } catch (err) {
      showToast(extractApiError(err, 'Failed to add user'), 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout title="Add New User">
      <div className="max-w-2xl mx-auto space-y-6">
        <button
          type="button"
          onClick={() => navigate('/admin/users')}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" /> Back to User Management
        </button>

        <Card>
          <CardHeader>
            <CardTitle>Create New User Account</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="Full Name"
                placeholder="John Doe"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                error={errors.fullName}
              />

              <Input
                label="Email Address"
                type="email"
                placeholder="john@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                error={errors.email}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Password"
                  type="password"
                  placeholder="Min 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  error={errors.password}
                />

                <Input
                  label="Age"
                  type="number"
                  min={0}
                  placeholder="30"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  error={errors.age}
                />
              </div>

              <label className="flex items-center justify-between rounded-xl border border-slate-200 p-3.5 cursor-pointer">
                <div>
                  <p className="text-sm font-medium text-slate-900">Active Account</p>
                  <p className="text-xs text-slate-500">Allow this user to sign in immediately</p>
                </div>
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
              </label>

              <div className="pt-2 flex justify-end gap-3">
                <Button type="button" variant="outline" onClick={() => navigate('/admin/users')}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  isLoading={loading}
                  leftIcon={<UserPlus className="h-4 w-4" />}
                >
                  Save User
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
};
