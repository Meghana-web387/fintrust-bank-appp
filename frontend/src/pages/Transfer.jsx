import { useState } from 'react';
import { transactionAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Layout from '../components/Layout';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { HiOutlineSwitchHorizontal, HiOutlineCheck, HiOutlineCurrencyRupee } from 'react-icons/hi';

export default function Transfer() {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    receiver_account: '',
    amount: '',
    description: '',
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(null);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(null);

    try {
      const { data } = await transactionAPI.transfer(formData);
      setSuccess(data);
      toast.success('Transfer completed successfully!');
      setFormData({ receiver_account: '', amount: '', description: '' });
    } catch (err) {
      toast.error(err.response?.data?.error || 'Transfer failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-xl mx-auto space-y-6">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-2xl md:text-3xl font-bold text-white">Fund Transfer</h1>
          <p className="text-gray-400 mt-1">Send money to another FinTrust account</p>
        </motion.div>

        <AnimatePresence mode="wait">
          {success ? (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="glass-card p-8 text-center"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 200 }}
                className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-bank-accent to-emerald-500 
                            flex items-center justify-center mb-6 shadow-lg shadow-bank-accent/25"
              >
                <HiOutlineCheck className="text-4xl text-white" />
              </motion.div>

              <h2 className="text-2xl font-bold text-white mb-2">Transfer Successful!</h2>
              <p className="text-gray-400 mb-6">{success.transaction?.formatted_amount} sent successfully</p>

              <div className="bg-white/5 rounded-xl p-4 space-y-3 mb-6 text-left">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-400">Transaction ID</span>
                  <span className="text-sm text-bank-accent font-mono">{success.transaction?.transaction_id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-400">To Account</span>
                  <span className="text-sm text-white">{success.transaction?.to}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-400">Amount</span>
                  <span className="text-sm text-white font-semibold">{success.transaction?.formatted_amount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-400">New Balance</span>
                  <span className="text-sm text-white font-semibold">{success.formatted_balance}</span>
                </div>
              </div>

              <button onClick={() => setSuccess(null)} className="btn-primary">
                Make Another Transfer
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="form"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card p-8"
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                  <HiOutlineSwitchHorizontal className="text-2xl text-white" />
                </div>
                <div>
                  <h2 className="font-semibold text-white">Transfer Funds</h2>
                  <p className="text-xs text-gray-400">From: {user?.account_number || 'Your Account'}</p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Receiver Account Number</label>
                  <input
                    type="text"
                    name="receiver_account"
                    value={formData.receiver_account}
                    onChange={handleChange}
                    className="input-field"
                    placeholder="e.g., FT1234567890"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Amount (₹)</label>
                  <div className="relative">
                    <HiOutlineCurrencyRupee className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                    <input
                      type="number"
                      name="amount"
                      value={formData.amount}
                      onChange={handleChange}
                      className="input-field pl-11"
                      placeholder="Enter amount"
                      min="1"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Description (Optional)</label>
                  <input
                    type="text"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    className="input-field"
                    placeholder="What's this transfer for?"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  ) : (
                    <>
                      <HiOutlineSwitchHorizontal />
                      Transfer Now
                    </>
                  )}
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Layout>
  );
}
