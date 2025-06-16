'use client';

// import Button from '@/components/ui/Button';
// import DataTable, { Column } from '@/components/ui/DataTable';
// import DeleteModal from '@/components/ui/DeleteModal';
// import IconButton from '@/components/ui/IconButton';
// import { UserCreateModal, UserEditModal } from '@/components/users';
// import { useAuth } from '@/lib/auth-context';
// import { UsersService } from '@/lib/users-service';
// import { User } from '@/types/user';
// import {
//   CheckCircle,
//   Edit,
//   Mail,
//   Plus,
//   RefreshCw,
//   Shield,
//   Trash2,
//   User as UserIcon,
//   XCircle
// } from 'lucide-react';
import { redirect } from 'next/navigation';
// import { useEffect, useState } from 'react';
// import { toast } from 'sonner';

/**
 * TODO: Determine what to do with this page. It's currently unlisted and connects to fake fata
 */
export default function UsersPage() {
  redirect('/');

  return <div>Users</div>;

  // const { username: currentUsername } = useAuth();
  // const [users, setUsers] = useState<User[]>([]);
  // const [loading, setLoading] = useState(true);
  // const [error, setError] = useState<string | null>(null);
  // const [showCreateModal, setShowCreateModal] = useState(false);
  // const [editingUser, setEditingUser] = useState<User | null>(null);
  // const [deletingUser, setDeletingUser] = useState<User | null>(null);
  // const [processingUserId, setProcessingUserId] = useState<string | null>(null);
  // const [refreshing, setRefreshing] = useState(false);
  // const router = useRouter();

  // useEffect(() => {
  //   loadUsers();

  //   // Set up polling to refresh users every 5 seconds like service templates
  //   const intervalId = setInterval(() => {
  //     // Don't show loading states for automatic polling
  //     UsersService.getUsers()
  //       .then(setUsers)
  //       .catch((err) => {
  //         console.error('Background refresh error:', err);
  //         // Don't show errors for background refresh failures
  //       });
  //   }, 5000);
  //   return () => clearInterval(intervalId);
  // }, []);

  // const loadUsers = async () => {
  //   try {
  //     setError(null);
  //     const data = await UsersService.getUsers();
  //     setUsers(data);
  //   } catch (err) {
  //     setError('Failed to load users');
  //     console.error('Error loading users:', err);
  //   } finally {
  //     setLoading(false);
  //     setRefreshing(false);
  //   }
  // };

  // const handleRefresh = () => {
  //   setRefreshing(true);
  //   setError(null); // Clear any existing errors like other pages
  //   loadUsers();
  // };

  // const handleCreateUser = async () => {
  //   await loadUsers();
  //   setShowCreateModal(false);
  // };

  // const handleEditUser = async () => {
  //   await loadUsers();
  //   setEditingUser(null);
  // };

  // const handleDeleteUser = async () => {
  //   if (!deletingUser) return;

  //   try {
  //     setProcessingUserId(deletingUser.id);
  //     await UsersService.deleteUser(deletingUser.id);
  //     await loadUsers();
  //     setDeletingUser(null);
  //     toast.success('User deleted successfully');
  //   } catch (err) {
  //     toast.error(err instanceof Error ? err.message : 'Failed to delete user');
  //     setError(err instanceof Error ? err.message : 'Failed to delete user');
  //   } finally {
  //     setProcessingUserId(null);
  //   }
  // };

  // const handleToggleStatus = async (user: User) => {
  //   try {
  //     setProcessingUserId(user.id);
  //     await UsersService.toggleUserStatus(user.id);
  //     await loadUsers();
  //   } catch (err) {
  //     setError(
  //       err instanceof Error ? err.message : 'Failed to update user status'
  //     );
  //   } finally {
  //     setProcessingUserId(null);
  //   }
  // };

  // const formatDate = (dateString: string) => {
  //   return new Date(dateString).toLocaleDateString('en-US', {
  //     year: 'numeric',
  //     month: 'short',
  //     day: 'numeric'
  //   });
  // };

  // const formatDateTime = (dateString: string) => {
  //   return new Date(dateString).toLocaleString('en-US', {
  //     year: 'numeric',
  //     month: 'short',
  //     day: 'numeric',
  //     hour: '2-digit',
  //     minute: '2-digit'
  //   });
  // };

  // // Define columns for the DataTable
  // const columns: Column<User>[] = [
  //   {
  //     header: 'User',
  //     key: 'user',
  //     cell: (user) => (
  //       <div className="flex items-center">
  //         <div className="flex-shrink-0 h-10 w-10">
  //           <div className="h-10 w-10 rounded-full bg-gray-200 dark:bg-gray-600 flex items-center justify-center">
  //             <UserIcon className="h-5 w-5 text-gray-500 dark:text-gray-400" />
  //           </div>
  //         </div>
  //         <div className="ml-4">
  //           <div className="flex items-center gap-2">
  //             <div className="text-sm font-medium text-gray-900 dark:text-white">
  //               {user.username}
  //             </div>
  //             {user.username === currentUsername && (
  //               <span className="text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 px-2 py-1 rounded">
  //                 You
  //               </span>
  //             )}
  //           </div>
  //           <div className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1">
  //             <Mail className="w-3 h-3" />
  //             {user.email}
  //           </div>
  //         </div>
  //       </div>
  //     )
  //   },
  //   {
  //     header: 'Role',
  //     key: 'role',
  //     cell: (user) => (
  //       <div className="flex items-center gap-1">
  //         {user.role === 'admin' ? (
  //           <>
  //             <Shield className="w-4 h-4 text-yellow-500" />
  //             <span className="text-sm font-medium text-yellow-600 dark:text-yellow-400">
  //               Admin
  //             </span>
  //           </>
  //         ) : (
  //           <>
  //             <UserIcon className="w-4 h-4 text-gray-500" />
  //             <span className="text-sm text-gray-600 dark:text-gray-400">
  //               User
  //             </span>
  //           </>
  //         )}
  //       </div>
  //     )
  //   },
  //   {
  //     header: 'Status',
  //     key: 'status',
  //     cell: (user) => (
  //       <span
  //         className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
  //           user.status === 'active'
  //             ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300'
  //             : 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300'
  //         }`}
  //       >
  //         {user.status === 'active' ? 'Active' : 'Inactive'}
  //       </span>
  //     )
  //   },
  //   {
  //     header: 'Created',
  //     key: 'created',
  //     cell: (user) => (
  //       <div className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
  //         <Shield className="w-3 h-3" />
  //         {formatDate(user.createdAt)}
  //       </div>
  //     )
  //   },
  //   {
  //     header: 'Last Login',
  //     key: 'lastLogin',
  //     cell: (user) => (
  //       <div className="text-sm text-gray-500 dark:text-gray-400">
  //         {user.lastLogin ? (
  //           <div className="flex items-center gap-1">
  //             <Shield className="w-3 h-3" />
  //             {formatDateTime(user.lastLogin)}
  //           </div>
  //         ) : (
  //           <span className="text-gray-400 dark:text-gray-500">Never</span>
  //         )}
  //       </div>
  //     )
  //   },
  //   {
  //     header: 'Actions',
  //     key: 'actions',
  //     className: 'text-right',
  //     cell: (user) => (
  //       <div className="flex justify-end space-x-2">
  //         <IconButton
  //           icon={
  //             user.status === 'active' ? (
  //               <XCircle className="w-4 h-4" />
  //             ) : (
  //               <CheckCircle className="w-4 h-4" />
  //             )
  //           }
  //           label={
  //             user.status === 'active' ? 'Deactivate user' : 'Activate user'
  //           }
  //           tooltip={user.status === 'active' ? 'Deactivate' : 'Activate'}
  //           variant={user.status === 'active' ? 'secondary' : 'success'}
  //           onClick={() => handleToggleStatus(user)}
  //           disabled={processingUserId === user.id}
  //         />
  //         <IconButton
  //           icon={<Edit className="w-4 h-4" />}
  //           label="Edit user"
  //           tooltip="Edit"
  //           variant="primary"
  //           onClick={() => setEditingUser(user)}
  //         />
  //         <IconButton
  //           icon={<Trash2 className="w-4 h-4" />}
  //           label="Delete user"
  //           tooltip="Delete"
  //           variant="danger"
  //           onClick={() => setDeletingUser(user)}
  //           disabled={processingUserId === user.id}
  //         />
  //       </div>
  //     )
  //   }
  // ];

  // if (loading) {
  //   return (
  //     <div className="flex justify-center items-center h-64">
  //       <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
  //     </div>
  //   );
  // }

  // if (error) {
  //   return (
  //     <div className="p-6">
  //       <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-700 rounded-lg p-4">
  //         <h2 className="text-red-800 dark:text-red-300 font-semibold">
  //           Error
  //         </h2>
  //         <p className="text-red-600 dark:text-red-400">{error}</p>
  //         <button
  //           onClick={loadUsers}
  //           className="mt-2 text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-200 underline"
  //         >
  //           Try again
  //         </button>
  //       </div>
  //     </div>
  //   );
  // }

  // return (
  //   <div className="p-6">
  //     <div className="flex justify-between items-center mb-6">
  //       <div>
  //         <h1 className="text-2xl font-bold">User Management</h1>
  //       </div>
  //       <div className="flex gap-3">
  //         <Button
  //           variant="secondary"
  //           onClick={handleRefresh}
  //           disabled={refreshing}
  //           isLoading={refreshing}
  //           leftIcon={<RefreshCw className="h-4 w-4" />}
  //           aria-label="Refresh users"
  //         >
  //           {refreshing ? 'Refreshing...' : 'Refresh'}
  //         </Button>
  //         <Button
  //           variant="primary"
  //           onClick={() => setShowCreateModal(true)}
  //           leftIcon={<Plus className="h-4 w-4" />}
  //         >
  //           Add User
  //         </Button>
  //       </div>
  //     </div>

  //     <DataTable
  //       data={users}
  //       columns={columns}
  //       keyExtractor={(user) => user.id}
  //       emptyState={{
  //         title: 'No Users',
  //         description:
  //           'There are no users available. Create a new user to get started.',
  //         actionText: 'Add User',
  //         actionLink: '#'
  //       }}
  //       className="shadow-md"
  //     />

  //     {/* Modals */}
  //     {showCreateModal && (
  //       <UserCreateModal
  //         onClose={() => setShowCreateModal(false)}
  //         onSuccess={handleCreateUser}
  //       />
  //     )}

  //     {editingUser && (
  //       <UserEditModal
  //         user={editingUser}
  //         onClose={() => setEditingUser(null)}
  //         onSuccess={handleEditUser}
  //       />
  //     )}

  //     {deletingUser && (
  //       <DeleteModal
  //         isOpen={true}
  //         onClose={() => setDeletingUser(null)}
  //         onConfirm={handleDeleteUser}
  //         isProcessing={processingUserId === deletingUser.id}
  //         title="Delete User"
  //         resourceName={deletingUser.username}
  //         resourceType="User"
  //         description={`Are you sure you want to delete the user <strong>${deletingUser.username}</strong>?<br><br>This action cannot be undone. The user will lose access to the system immediately.`}
  //         warning={
  //           deletingUser.role === 'admin'
  //             ? 'This user has admin privileges. Make sure there are other admin users available.'
  //             : undefined
  //         }
  //         warningType="warning"
  //       />
  //     )}
  //   </div>
  // );
}
