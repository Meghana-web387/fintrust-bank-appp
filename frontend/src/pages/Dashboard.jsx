import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { accountAPI, transactionAPI } from '../services/api';
import Layout from '../components/Layout';
import { motion } from 'framer-motion';
import {
  HiOutlineCurrencyRupee,
  HiOutlineSwitchHorizontal,
  HiOutlineClipboardList,
  HiOutlineTrendingUp,
  HiOutlineTrendingDown,
  HiOutlineRefresh,
} from 'react-icons/hi';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [account, setAccount] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [accRes, txnRes] = await Promise.all([
        accountAPI.getAccount(),
        transactionAPI.getTransactions({ limit: 5 }),
      ]);
      setAccount(accRes.data.account);
      setTransactions(txnRes.data.transactions);
    } catch {
      // Account data might not be available yet
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: (i) => ({
      opacity: 1,
      y: 0,
      transition: { delay: i * 0.1, duration: 0.4 },
    }),
  };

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
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-white">
              Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 17 ? 'Afternoon' : 'Evening'},{' '}
              <span className="gradient-text">{user?.full_name?.split(' ')[0] || 'User'}</span>
            </h1>
            <p className="text-gray-400 mt-1">Here's your banking overview</p>
          </div>
          <button onClick={fetchDashboardData} className="p-2 rounded-xl hover:bg-white/5 transition-colors">
            <HiOutlineRefresh className="text-xl text-gray-400" />
          </button>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <motion.div custom={0} variants={cardVariants} initial="hidden" animate="visible"
            className="glass-card p-6 animate-pulse-glow cursor-pointer" onClick={() => navigate('/balance')}>
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-bank-accent to-emerald-500 flex items-center justify-center">
                <HiOutlineCurrencyRupee className="text-2xl text-white" />
              </div>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                account?.status === 'active'
                  ? 'bg-green-500/10 text-green-400'
                  : 'bg-red-500/10 text-red-400'
              }`}>
                {account?.status || 'Active'}
              </span>
            </div>
            <p className="text-sm text-gray-400">Current Balance</p>
            <p className="text-2xl font-bold text-white mt-1">
              {account ? formatCurrency(account.balance) : '₹5,00,000.00'}
            </p>
            <p className="text-xs text-gray-500 mt-2">Click to check balance</p>
          </motion.div>

          <motion.div custom={1} variants={cardVariants} initial="hidden" animate="visible" className="glass-card p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center">
                <HiOutlineClipboardList className="text-2xl text-white" />
              </div>
            </div>
            <p className="text-sm text-gray-400">Account Number</p>
            <p className="text-lg font-bold text-white mt-1">{account?.account_number || user?.account_number || 'N/A'}</p>
            <p className="text-xs text-gray-500 mt-2">Your unique bank ID</p>
          </motion.div>

          <motion.div custom={2} variants={cardVariants} initial="hidden" animate="visible"
            className="glass-card p-6 cursor-pointer hover:border-bank-accent/20 transition-colors" onClick={() => navigate('/transfer')}>
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                <HiOutlineSwitchHorizontal className="text-2xl text-white" />
              </div>
            </div>
            <p className="text-sm text-gray-400">Quick Transfer</p>
            <p className="text-lg font-bold text-white mt-1">Send Money</p>
            <p className="text-xs text-gray-500 mt-2">Transfer funds instantly</p>
          </motion.div>

          <motion.div custom={3} variants={cardVariants} initial="hidden" animate="visible"
            className="glass-card p-6 cursor-pointer hover:border-bank-accent/20 transition-colors" onClick={() => navigate('/transactions')}>
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center">
                <HiOutlineTrendingUp className="text-2xl text-white" />
              </div>
            </div>
            <p className="text-sm text-gray-400">Transactions</p>
            <p className="text-lg font-bold text-white mt-1">{transactions.length}</p>
            <p className="text-xs text-gray-500 mt-2">View all transactions</p>
          </motion.div>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="glass-card">
          <div className="p-6 border-b border-white/5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">Recent Transactions</h2>
              <button onClick={() => navigate('/transactions')} className="text-sm text-bank-accent hover:text-emerald-400 transition-colors">
                View All
              </button>
            </div>
          </div>

          {transactions.length > 0 ? (
            <div className="divide-y divide-white/5">
              {transactions.map((txn, i) => (
                <motion.div
                  key={txn.transaction_id || i}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + i * 0.1 }}
                  className="p-4 px-6 flex items-center justify-between hover:bg-white/5 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      txn.direction === 'credit'
                        ? 'bg-green-500/10 text-green-400'
                        : 'bg-red-500/10 text-red-400'
                    }`}>
                      {txn.direction === 'credit' ? <HiOutlineTrendingDown className="text-xl" /> : <HiOutlineTrendingUp className="text-xl" />}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white">{txn.description || 'Fund Transfer'}</p>
                      <p className="text-xs text-gray-500">
                        {new Date(txn.created_at).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                  </div>
                  <span className={`text-sm font-semibold ${
                    txn.direction === 'credit' ? 'text-green-400' : 'text-red-400'
                  }`}>
                    {txn.direction === 'credit' ? '+' : '-'}{formatCurrency(txn.amount)}
                  </span>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="p-12 text-center">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-white/5 flex items-center justify-center mb-4">
                <HiOutlineClipboardList className="text-3xl text-gray-500" />
              </div>
              <p className="text-gray-400">No transactions yet</p>
              <p className="text-sm text-gray-500 mt-1">Make your first transfer to get started</p>
            </div>
          )}
        </motion.div>
      </div>
    </Layout>
  );
}
