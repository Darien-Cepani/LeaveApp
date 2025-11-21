import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import api from '../api/axios';
import type { User } from '../types';
import { notify } from '../lib/notifications';
import { motion } from 'framer-motion';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import SearchNFilter from '../components/custom/SearchNFilter';
import UserRolePill from '../components/custom/UserRolePill';
import ConfirmDialog from '../components/custom/ConfirmDialog';
import { Label } from '@radix-ui/react-label';
import { formatDate } from '@/utils/date';

const AdminUsers = () => {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [newUser, setNewUser] = useState({ username: '', password: '', email: '', role: 'USER' as 'USER' | 'SUPERVISOR' | 'ADMIN', joinDate: '' });
    const [search, setSearch] = useState('');
    const [roleFilter, setRoleFilter] = useState<'ALL' | 'USER' | 'SUPERVISOR' | 'ADMIN'>('ALL');
    const [sortKey, setSortKey] = useState<'username' | 'email' | 'role' | 'joinDate'>('username');
    const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
    const [globalAllowance, setGlobalAllowance] = useState<number | ''>('');
    const [savingAllowance, setSavingAllowance] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [deleteUserId, setDeleteUserId] = useState<number | null>(null);
    const [deleteUsername, setDeleteUsername] = useState('');
    const [deletingUser, setDeletingUser] = useState(false);

    useEffect(() => {
        fetchUsers();
        fetchAllowance();
    }, []);

    const fetchUsers = async () => {
        try {
            const response = await api.get<User[]>('/admin/users');
            setUsers(response.data);
        } catch (error) {
            console.error("Failed to fetch users", error);
        } finally {
            setLoading(false);
        }
    };

    const fetchAllowance = async () => {
        try {
            const res = await api.get<{ value: number }>('/admin/settings/allowance');
            setGlobalAllowance(res.data.value);
        } catch (error) {
            console.error('Failed to fetch allowance', error);
        }
    };

    const handleSaveAllowance = async () => {
        if (globalAllowance === '') return;
        if (globalAllowance < 0) {
            notify.error('Allowance must be zero or positive.');
            return;
        }
        try {
            setSavingAllowance(true);
            await api.put('/admin/settings/allowance', { value: globalAllowance });
            notify.success('Annual leave allowance updated', {
                description: `New global annual allowance set to ${globalAllowance} day${globalAllowance === 1 ? '' : 's'}.`,
            });
        } catch (error) {
            console.error('Failed to update allowance', error);
            notify.error('Failed to update allowance', {
                description: 'Please try again or contact an administrator.',
            });
        } finally {
            setSavingAllowance(false);
        }
    };

    const handleDelete = (id: number, username: string) => {
        setDeleteUserId(id);
        setDeleteUsername(username);
        setDeleteDialogOpen(true);
    };

    const confirmDeleteUser = async () => {
        if (deleteUserId == null) return;
        try {
            setDeletingUser(true);
            await api.delete(`/admin/users/${deleteUserId}`);
            setUsers(users.filter(u => u.id !== deleteUserId));
            notify.success('User deleted', {
                description: 'The user account has been removed.',
            });
        } catch (error) {
            console.error('Failed to delete user', error);
            notify.error('Failed to delete user', {
                description: 'Please try again or check the server logs.',
            });
        } finally {
            setDeletingUser(false);
            setDeleteDialogOpen(false);
            setDeleteUserId(null);
            setDeleteUsername('');
        }
    };

    const handleCreate = async (e: FormEvent) => {
        e.preventDefault();
        try {
            const response = await api.post<User>('/admin/users', newUser);
            setUsers([...users, response.data]);
            setNewUser({ username: '', password: '', email: '', role: 'USER', joinDate: '' });
            notify.success('User created', {
                description: `Account created for ${response.data.username}.`,
            });
        } catch (error) {
            notify.error('Failed to create user', {
                description: 'Please check the form data or try again later.',
            });
        }
    };

    const filteredUsers = useMemo(() => {
        let list = [...users];

        if (search.trim()) {
            const q = search.trim().toLowerCase();
            list = list.filter(
                (u) =>
                    u.username.toLowerCase().includes(q) ||
                    u.email.toLowerCase().includes(q),
            );
        }

        if (roleFilter !== 'ALL') {
            list = list.filter((u) => u.role === roleFilter);
        }

        list.sort((a, b) => {
            const dir = sortDir === 'asc' ? 1 : -1;
            if (sortKey === 'username') {
                return dir * a.username.localeCompare(b.username);
            }
            if (sortKey === 'email') {
                return dir * a.email.localeCompare(b.email);
            }
            if (sortKey === 'role') {
                return dir * a.role.localeCompare(b.role);
            }
            if (sortKey === 'joinDate') {
                return dir * a.joinDate.localeCompare(b.joinDate);
            }
            return 0;
        });

        return list;
    }, [users, search, roleFilter, sortKey, sortDir]);

    if (loading) return <div className="p-4">Loading...</div>;

    return (
        <motion.div
          className="space-y-6"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center justify-between">
            <h1 className="flex items-center gap-2 text-2xl font-bold text-gray-900">
              <i className="ri-team-line text-blue-600" />
              User Management
            </h1>
          </div>

          <div className="flex flex-col gap-4">
          <Card className="flex flex-row items-center justify-between gap-6 px-6 py-4">
            <CardHeader className="p-0 w-1/2">
              <CardTitle className="text-base flex items-center gap-2">
                <i className="ri-settings-3-line text-blue-600" />
                Annual leave allowance
              </CardTitle>
              <CardDescription className="text-xs text-gray-500 mt-1">
                Current max days allocation:{' '}
                <span className="font-semibold text-gray-900">
                  {globalAllowance === '' ? 'not set' : `${globalAllowance} day${globalAllowance === 1 ? '' : 's'}`}
                </span>
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0 w-1/2">
              <div className="flex items-end gap-3">
                <div className="flex-1 min-w-[140px]">
                  <Label
                    htmlFor="annualAllowance"
                    className="text-xs font-medium text-gray-700"
                  >
                    Days per year
                  </Label>
                  <Input
                    id="annualAllowance"
                    type="number"
                    min={0}
                    value={globalAllowance}
                    onChange={(e) => {
                      const val = e.target.value;
                      setGlobalAllowance(val === '' ? '' : Number(val));
                    }}
                    className="h-9"
                  />
                </div>
                <Button
                  type="button"
                  onClick={handleSaveAllowance}
                  disabled={savingAllowance || globalAllowance === ''}
                  className="inline-flex items-center gap-2 h-9"
                >
                  {savingAllowance ? (
                    <i className="ri-loader-4-line animate-spin" />
                  ) : (
                    <i className="ri-save-3-line" />
                  )}
                  Save
                </Button>
              </div>
            </CardContent>
          </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <i className="ri-user-add-line text-blue-600" />
                  Add new user
                </CardTitle>
                <CardDescription>
                  Create a new account with the appropriate role and join date.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form
                  onSubmit={handleCreate}
                  className="flex flex-row gap-5 items-end"
                >
                  <div>
                    <Label
                      htmlFor="username"
                      className="text-sm font-medium text-gray-700"
                    >
                      Username
                    </Label>
                    <Input
                      id="username"
                      type="text"
                      placeholder="Username"
                      value={newUser.username}
                      onChange={(e) =>
                        setNewUser({ ...newUser, username: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div>
                    <Label
                      htmlFor="password"
                      className="text-sm font-medium text-gray-700"
                    >
                      Password
                    </Label>
                    <Input
                      id="password"
                      type="password"
                      placeholder="Password"
                      value={newUser.password}
                      onChange={(e) =>
                        setNewUser({ ...newUser, password: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div>
                    <Label
                      htmlFor="email"
                      className="text-sm font-medium text-gray-700"
                    >
                      Email
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="Email"
                      value={newUser.email}
                      onChange={(e) =>
                        setNewUser({ ...newUser, email: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div>
                    <Label
                      htmlFor="role"
                      className="text-sm font-medium text-gray-700"
                    >
                      Role
                    </Label>
                    <select
                      id="role"
                      className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      value={newUser.role}
                      onChange={(e) =>
                        setNewUser({
                          ...newUser,
                          role: e.target.value as 'USER' | 'SUPERVISOR' | 'ADMIN',
                        })
                      }
                    >
                      <option value="USER">User</option>
                      <option value="SUPERVISOR">Supervisor</option>
                      <option value="ADMIN">Admin</option>
                    </select>
                  </div>
                  <div>
                    <Label
                      htmlFor="joinDate"
                      className="text-sm font-medium text-gray-700"
                    >
                      Join Date
                    </Label>
                    <Input
                      id="joinDate"
                      type="date"
                      value={newUser.joinDate}
                      onChange={(e) =>
                        setNewUser({ ...newUser, joinDate: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className="sm:col-span-2 flex justify-end">
                    <Button type="submit" className="inline-flex items-center gap-2">
                      <i className="ri-save-3-line" />
                      Create user
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div>
                    <CardTitle className="text-base">All users</CardTitle>
                    <CardDescription>
                      Search, filter and manage existing accounts.
                    </CardDescription>
                  </div>
                  <SearchNFilter
                    search={search}
                    onSearchChange={setSearch}
                    statusFilter="ALL"
                    onStatusFilterChange={() => {}}
                    typeFilter="ALL"
                    onTypeFilterChange={() => {}}
                    sortKey={sortKey}
                    onSortKeyChange={(v) =>
                      setSortKey(
                        v as 'username' | 'email' | 'role' | 'joinDate',
                      )
                    }
                    sortDir={sortDir}
                    onSortDirChange={setSortDir}
                    searchPlaceholder="Search by username or email"
                    showUserRoleFilter
                    userRoleFilter={roleFilter}
                    onUserRoleFilterChange={setRoleFilter}
                  />
                </div>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto -mx-4 md:mx-0">
                  <Table className="min-w-[640px]">
                    <TableHeader>
                      <TableRow>
                        <TableHead>Username</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead>Join date</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredUsers.map((user) => (
                        <TableRow key={user.id}>
                          <TableCell className="font-medium">
                            {user.username}
                          </TableCell>
                          <TableCell>{user.email}</TableCell>
                          <TableCell>
                            <UserRolePill role={user.role as any} />
                          </TableCell>
                          <TableCell>{formatDate(user.joinDate)}</TableCell>
                          <TableCell>
                            <Button
                              type="button"
                              variant="destructive"
                              size="sm"
                              className="inline-flex items-center gap-1 cursor-pointer hover:translate-y-[0.5px] active:scale-95 transition"
                              onClick={() => handleDelete(user.id, user.username)}
                            >
                              <i className="ri-delete-bin-6-line" /> Delete
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                      {filteredUsers.length === 0 && (
                        <TableRow>
                          <TableCell
                            colSpan={5}
                            className="text-center text-sm text-gray-500"
                          >
                            No users found.
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </div>

          <ConfirmDialog
            open={deleteDialogOpen}
            title="Delete user account"
            description={deleteUsername ? `Are you sure you want to delete the account for ${deleteUsername}? This action cannot be undone.` : 'Are you sure you want to delete this user account?'}
            confirmLabel="Delete user"
            cancelLabel="Cancel"
            variant="destructive"
            loading={deletingUser}
            onConfirm={confirmDeleteUser}
            onCancel={() => {
              if (deletingUser) return;
              setDeleteDialogOpen(false);
              setDeleteUserId(null);
              setDeleteUsername('');
            }}
          />

        </motion.div>
    );
};

export default AdminUsers;
