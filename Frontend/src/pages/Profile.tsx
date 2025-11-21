import { useState } from 'react';
import { motion } from 'framer-motion';
import api from '../api/axios';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/card';
import { Label } from '../components/ui/label';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { useAuth } from '../context/AuthContext';
import UserRolePill from '@/components/custom/UserRolePill';
import { notify } from '../lib/notifications';

const Profile = () => {
  const { username, role } = useAuth();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      notify.error('New passwords do not match');
      return;
    }
    setLoading(true);
    try {
      await api.post('/auth/change-password', { currentPassword, newPassword });
      notify.success('Password updated successfully');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      const msg = err?.response?.data || 'Failed to update password';
      notify.error(String(msg));
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      className="space-y-6"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="space-y-1">
        <h1 className="flex items-center gap-2 text-2xl font-bold text-gray-900">
          <i className="ri-user-settings-line text-blue-600" />
          Profile
        </h1>
        <p className="text-sm text-gray-500">
          Manage your account details and keep your password secure.
        </p>
      </div>

      <div className="flex flex-col gap-6">
        <div className="flex flex-row gap-6">
          <Card className="flex-1">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <i className="ri-id-card-line text-blue-600" />
                Account info
              </CardTitle>
              <CardDescription>Your basic profile details.</CardDescription>
            </CardHeader>
            <CardContent className="text-sm flex flex-row gap-4">
              <div className="flex flex-col w-3/4">
                <div className="text-xs text-gray-500">Username</div>
                <div className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-gray-800">
                  {username}
                </div>
              </div>
              <div className="flex flex-col w-1/4 gap-2">
                <div className="text-xs text-gray-500">Role</div>
                <UserRolePill role={(role ?? 'USER') as 'USER' | 'SUPERVISOR' | 'ADMIN'} />
              </div>
            </CardContent>
            <div className="border-2 rounded-2xl border-dashed border-slate-200 bg-slate-50/60 p-3 m-5">
              <div className="pb-3">
                <div className="text-sm flex items-center gap-2">
                  <i className="ri-shield-check-line text-blue-500" />
                  Security tips
                </div>
                <div className="text-xs pt-2">
                  A few quick reminders to help keep your account safe.
                </div>
              </div>
              <div>
                <ul className="space-y-2 text-xs text-gray-700 list-disc pl-4">
                  <li>Use a unique password that you don&apos;t reuse on other systems.</li>
                  <li>Never share your credentials over email or chat.</li>
                  <li>Log out when using shared or public devices.</li>
                  <li>Contact your administrator if you suspect any unusual activity.</li>
                </ul>
              </div>
          </div>

          </Card>

          <Card className="flex-1">
            <CardHeader>
              <CardTitle className="text-base">Change password</CardTitle>
              <CardDescription>
                Update your account password to keep your account secure.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="currentPassword">Current password</Label>
                  <Input
                    id="currentPassword"
                    type="password"
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="newPassword">New password</Label>
                  <Input
                    id="newPassword"
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirm new password</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                </div>
                <Button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center gap-2"
                >
                  {loading ? (
                    <i className="ri-loader-4-line animate-spin" />
                  ) : (
                    <i className="ri-key-2-line" />
                  )}
                  {loading ? 'Saving…' : 'Save changes'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </motion.div>
  );
};

export default Profile;
