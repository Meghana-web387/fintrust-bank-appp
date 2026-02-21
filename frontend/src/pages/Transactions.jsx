import { useState, useEffect } from 'react';
import { transactionAPI } from '../services/api';
import Layout from '../components/Layout';
import { motion } from 'framer-motion';
import {
  HiOutlineClipboardList,
  HiOutlineTrendingUp,
  HiOutlineTrendingDown,
  HiOutlineChevronLeft,
  HiOutlineChevronRight,
  HiOutlineFilter,
} from 'react-icons/hi';

export default function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchTransactions();
  }, [page, filter]);

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const { data } = await transactionAPI.getTransactions({
        page,
        limit: 10,
        type: filter,
      });
      setTransactions(data.transactions);
    } catch {
      // Handle error silently
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(amount);
  };

  return (
    <Layout>
      <div className="space-y-6">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-white">Transactions</h1>
            <p className="text-gray-400 mt-1">Your complete transaction history</p>
          </div>

          <div className="flex items-center gap-2">
            <HiOutlineFilter className="text-gray-400" />
            <select
              value={filter}
              onChange={(e) => { setFilter(e.target.value); setPage(1); }}
              className="bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-sm text-white 
                         focus:outline-none focus:border-bank-accent/50"
            >
              <option value="all">All Transactions</option>
              <option value="credit">Credits Only</option>
              <option value="debit">Debits Only</option>
            </select>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-bank-accent"></div>
            </div>
          ) : transactions.length > 0 ? (
            <>
              <div className="hidden md:grid grid-cols-5 gap-4 p-4 px-6 text-xs font-medium text-gray-500 uppercase tracking-wider border-b border-white/5">
                <span>Transaction ID</span>
                <span>Type</span>
                <span>Description</span>
                <span>Date</span>
                <span className="text-right">Amount</span>
              </div>

              <div className="divide-y divide-white/5">
                {transactions.map((txn, i) => (
                  <motion.div
                    key={txn.transaction_id || i}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="p-4 px-6 hover:bg-white/5 transition-colors"
                  >
                    <div className="md:grid md:grid-cols-5 md:gap-4 md:items-center flex flex-col gap-2">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                          txn.direction === 'credit' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'
                        }`}>
                          {txn.direction === 'credit' ? <HiOutlineTrendingDown /> : <HiOutlineTrendingUp />}
                        </div>
                        <span className="text-xs text-gray-400 font-mono truncate">{txn.transaction_id}</span>
                      </div>
                      <span className={`text-sm font-medium capitalize ${
                        txn.direction === 'credit' ? 'text-green-400' : 'text-red-400'
                      }`}>
                        {txn.direction}
                      </span>
                      <span className="text-sm text-gray-300">{txn.description || 'Fund Transfer'}</span>
                      <span className="text-sm text-gray-400">
                        {new Date(txn.created_at).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                      <span className={`text-sm font-semibold text-right ${
                        txn.direction === 'credit' ? 'text-green-400' : 'text-red-400'
                      }`}>
                        {txn.direction === 'credit' ? '+' : '-'}{formatCurrency(txn.amount)}
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>

              <div className="flex items-center justify-between p-4 px-6 border-t border-white/5">
                <button
                  onClick={() => setPage(Math.max(1, page - 1))}
                  disabled={page === 1}
                  className="btn-secondary py-2 px-4 text-sm flex items-center gap-1 disabled:opacity-30"
                >
                  <HiOutlineChevronLeft /> Previous
                </button>
                <span className="text-sm text-gray-400">Page {page}</span>
                <button
                  onClick={() => setPage(page + 1)}
                  disabled={transactions.length < 10}
                  className="btn-secondary py-2 px-4 text-sm flex items-center gap-1 disabled:opacity-30"
                >
                  Next <HiOutlineChevronRight />
                </button>
              </div>
            </>
          ) : (
            <div className="p-16 text-center">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-white/5 flex items-center justify-center mb-4">
                <HiOutlineClipboardList className="text-3xl text-gray-500" />
              </div>
              <p className="text-gray-400 font-medium">No transactions found</p>
              <p className="text-sm text-gray-500 mt-1">Transactions will appear here once you make transfers</p>
            </div>
          )}
        </motion.div>
      </div>
    </Layout>
  );
}
