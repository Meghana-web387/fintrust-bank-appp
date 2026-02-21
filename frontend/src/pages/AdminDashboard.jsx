import { useState, useEffect } from 'react';
import { adminAPI } from '../services/api';
import Layout from '../components/Layout';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  HiOutlineUsers,
  HiOutlineCreditCard,
  HiOutlineClipboardList,
  HiOutlineCurrencyRupee,
  HiOutlineLockClosed,
  HiOutlineLockOpen,
  HiOutlineTrash,
  HiOutlineShieldCheck,
} from 'react-icons/hi';

export default function AdminDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [users, setUsers] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [analyticsRes, usersRes, accountsRes] = await Promise.all([
        adminAPI.getAnalytics(),
        adminAPI.getUsers(),
        adminAPI.getAccounts(),
      ]);
      setAnalytics(analyticsRes.data.analytics);
      setUsers(usersRes.data.users);
      setAccounts(accountsRes.data.accounts);
    } catch {
      toast.error('Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  const handleFreeze = async (id) => {
    try {
      await adminAPI.freezeAccount(id);
      toast.success('Account frozen');
      fetchData();
    } catch (err) {
      toast.error('Failed to freeze account');
    }
  };

  const handleUnfreeze = async (id) => {
    try {
      await adminAPI.unfreezeAccount(id);
      toast.success('Account unfrozen');
      fetchData();
    } catch (err) {
      toast.error('Failed to unfreeze account');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this account?')) return;
    try {
      await adminAPI.deleteAccount(id);
      toast.success('Account deleted');
      fetchData();
    } catch (err) {
      toast.error('Failed to delete account');
    }
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: HiOutlineShieldCheck },
    { id: 'users', label: 'Users', icon: HiOutlineUsers },
    { id: 'accounts', label: 'Accounts', icon: HiOutlineCreditCard },
  ];

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-bank-accent"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center gap-3">
            <HiOutlineShieldCheck className="text-2xl text-bank-accent" />
            <h1 className="text-2xl md:text-3xl font-bold text-white">Admin Panel</h1>
          </div>
          <p className="text-gray-400 mt-1">Manage users, accounts, and view analytics</p>
        </motion.div>

        <div className="flex gap-2 border-b border-white/5 pb-0">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-medium transition-all border-b-2 -mb-px ${
                activeTab === id
                  ? 'border-bank-accent text-bank-accent'
                  : 'border-transparent text-gray-400 hover:text-white'
              }`}
            >
              <Icon /> {label}
            </button>
          ))}
        </div>

        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Total Users', value: analytics?.total_users || 0, icon: HiOutlineUsers, color: 'from-blue-500 to-indigo-500' },
                { label: 'Total Accounts', value: analytics?.total_accounts || 0, icon: HiOutlineCreditCard, color: 'from-purple-500 to-pink-500' },
                { label: 'Total Transactions', value: analytics?.total_transactions || 0, icon: HiOutlineClipboardList, color: 'from-amber-500 to-orange-500' },
                { label: 'Total Bank Balance', value: analytics?.total_bank_balance || '₹0', icon: HiOutlineCurrencyRupee, color: 'from-bank-accent to-emerald-500', isString: true },
              ].map((stat, i) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="glass-card p-6"
                >
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center mb-4`}>
                    <stat.icon className="text-2xl text-white" />
                  </div>
                  <p className="text-sm text-gray-400">{stat.label}</p>
                  <p className="text-2xl font-bold text-white mt-1">
                    {stat.isString ? stat.value : stat.value.toLocaleString('en-IN')}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'users' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card overflow-hidden">
            <div className="p-6 border-b border-white/5">
              <h2 className="font-semibold text-white">All Registered Users ({users.length})</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-xs font-medium text-gray-500 uppercase tracking-wider border-b border-white/5">
                    <th className="p-4 text-left">Name</th>
                    <th className="p-4 text-left">Email</th>
                    <th className="p-4 text-left">Phone</th>
                    <th className="p-4 text-left">Role</th>
                    <th className="p-4 text-left">Status</th>
                    <th className="p-4 text-left">Joined</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-white/5 transition-colors">
                      <td className="p-4 text-white font-medium">{u.full_name}</td>
                      <td className="p-4 text-gray-300">{u.email}</td>
                      <td className="p-4 text-gray-300">{u.phone || 'N/A'}</td>
                      <td className="p-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          u.role === 'admin' ? 'bg-purple-500/10 text-purple-400' : 'bg-blue-500/10 text-blue-400'
                        }`}>{u.role}</span>
                      </td>
                      <td className="p-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          u.is_locked ? 'bg-red-500/10 text-red-400' : 'bg-green-500/10 text-green-400'
                        }`}>{u.is_locked ? 'Locked' : 'Active'}</span>
                      </td>
                      <td className="p-4 text-gray-400">
                        {new Date(u.created_at).toLocaleDateString('en-IN')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {users.length === 0 && (
              <div className="p-12 text-center text-gray-400">No users registered yet</div>
            )}
          </motion.div>
        )}

        {activeTab === 'accounts' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card overflow-hidden">
            <div className="p-6 border-b border-white/5">
              <h2 className="font-semibold text-white">All Bank Accounts ({accounts.length})</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-xs font-medium text-gray-500 uppercase tracking-wider border-b border-white/5">
                    <th className="p-4 text-left">Account No.</th>
                    <th className="p-4 text-left">Holder</th>
                    <th className="p-4 text-left">Email</th>
                    <th className="p-4 text-left">Balance</th>
                    <th className="p-4 text-left">Status</th>
                    <th className="p-4 text-left">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {accounts.map((a) => (
                    <tr key={a.id} className="hover:bg-white/5 transition-colors">
                      <td className="p-4 text-bank-accent font-mono text-xs">{a.account_number}</td>
                      <td className="p-4 text-white font-medium">{a.full_name}</td>
                      <td className="p-4 text-gray-300">{a.email}</td>
                      <td className="p-4 text-white font-semibold">{a.formatted_balance}</td>
                      <td className="p-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          a.status === 'active' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'
                        }`}>{a.status}</span>
                      </td>
                      <td className="p-4">
                        <div className="flex gap-2">
                          {a.status === 'active' ? (
                            <button onClick={() => handleFreeze(a.id)}
                              className="p-2 rounded-lg bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 transition-colors"
                              title="Freeze Account">
                              <HiOutlineLockClosed className="text-sm" />
                            </button>
                          ) : (
                            <button onClick={() => handleUnfreeze(a.id)}
                              className="p-2 rounded-lg bg-green-500/10 text-green-400 hover:bg-green-500/20 transition-colors"
                              title="Unfreeze Account">
                              <HiOutlineLockOpen className="text-sm" />
                            </button>
                          )}
                          <button onClick={() => handleDelete(a.id)}
                            className="p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors"
                            title="Delete Account">
                            <HiOutlineTrash className="text-sm" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {accounts.length === 0 && (
              <div className="p-12 text-center text-gray-400">No accounts created yet</div>
            )}
          </motion.div>
        )}
      </div>
    </Layout>
  );
}
