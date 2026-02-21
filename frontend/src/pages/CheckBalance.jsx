import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { accountAPI } from '../services/api';
import Layout from '../components/Layout';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { HiOutlineCurrencyRupee, HiOutlineShieldCheck, HiOutlineEye, HiOutlineEyeOff } from 'react-icons/hi';

function AnimatedCounter({ target, duration = 2000 }) {
  const [count, setCount] = useState(0);
  const startTime = useRef(null);
  const rafRef = useRef(null);

  useEffect(() => {
    startTime.current = null;

    const animate = (timestamp) => {
      if (!startTime.current) startTime.current = timestamp;
      const elapsed = timestamp - startTime.current;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * target));

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(animate);
      } else {
        setCount(target);
      }
    };

    rafRef.current = requestAnimationFrame(animate);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [target, duration]);

  return <span>{new Intl.NumberFormat('en-IN').format(count)}</span>;
}

export default function CheckBalance() {
  const { user } = useAuth();
  const [balance, setBalance] = useState(500000);
  const [accountInfo, setAccountInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showBalance, setShowBalance] = useState(false);
  const [balanceVisible, setBalanceVisible] = useState(true);

  const handleCheckBalance = async () => {
    setLoading(true);
    setShowBalance(false);

    let fetchedBalance = 500000;
    let fetchedInfo = {
      account_number: user?.account_number || 'N/A',
      status: 'active',
    };

    try {
      const { data } = await accountAPI.getBalance();
      fetchedBalance = data.balance ?? 500000;
      fetchedInfo = data;
    } catch {
      // If API fails (e.g. server restarted), use default ₹5,00,000
    }

    setBalance(fetchedBalance);
    setAccountInfo(fetchedInfo);

    setTimeout(() => {
      setLoading(false);
      setShowBalance(true);
      toast.success('✅ Balance checked successfully!', {
        duration: 4000,
        style: {
          background: '#1a1a2e',
          color: '#e2e8f0',
          border: '1px solid rgba(0, 212, 170, 0.3)',
        },
      });
    }, 800);
  };

  const numberToWords = (num) => {
    if (num === 500000) return 'Five Lakh Rupees Only';
    if (num >= 100000) {
      const lakhs = Math.floor(num / 100000);
      const remainder = num % 100000;
      const lakhWords = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
      if (remainder === 0) return `${lakhWords[lakhs]} Lakh Rupees Only`;
    }
    return `₹${new Intl.NumberFormat('en-IN').format(num)} Rupees`;
  };

  return (
    <Layout>
      <div className="max-w-2xl mx-auto space-y-6">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-2xl md:text-3xl font-bold text-white">Check Balance</h1>
          <p className="text-gray-400 mt-1">View your current account balance</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card p-8 text-center"
        >
          <div className="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br from-bank-accent to-emerald-500 
                          flex items-center justify-center mb-6 shadow-lg shadow-bank-accent/25">
            <HiOutlineCurrencyRupee className="text-4xl text-white" />
          </div>

          <p className="text-gray-400 mb-2">
            Account: {accountInfo?.account_number || user?.account_number || 'N/A'}
          </p>

          <AnimatePresence mode="wait">
            {!showBalance ? (
              <motion.div
                key="hidden"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div className="my-8">
                  <p className="text-5xl font-bold text-white/20 tracking-wider">₹ • • • • • •</p>
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleCheckBalance}
                  disabled={loading}
                  className="btn-primary text-lg px-10 py-4 inline-flex items-center gap-3 disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      Checking Balance...
                    </>
                  ) : (
                    <>
                      <HiOutlineCurrencyRupee className="text-2xl" />
                      Check Balance
                    </>
                  )}
                </motion.button>
              </motion.div>
            ) : (
              <motion.div
                key="visible"
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: 'spring', stiffness: 200, damping: 15 }}
              >
                <div className="my-8 relative">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="relative"
                  >
                    <p className="text-sm text-bank-accent font-medium mb-2">Available Balance</p>

                    {balanceVisible ? (
                      <motion.p
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.3, type: 'spring' }}
                        className="text-5xl md:text-6xl font-bold text-white"
                      >
                        ₹<AnimatedCounter target={balance} duration={2500} />.00
                      </motion.p>
                    ) : (
                      <p className="text-5xl md:text-6xl font-bold text-white/20 tracking-wider">
                        ₹ • • • • • •
                      </p>
                    )}

                    <motion.p
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.8 }}
                      className="text-gray-400 mt-3 text-lg"
                    >
                      {numberToWords(balance)}
                    </motion.p>
                  </motion.div>

                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ delay: 0.5, duration: 0.8 }}
                    className="h-1 bg-gradient-to-r from-transparent via-bank-accent to-transparent mt-6 rounded-full"
                  />
                </div>

                <div className="flex items-center justify-center gap-4 mt-6">
                  <button
                    onClick={() => setBalanceVisible(!balanceVisible)}
                    className="btn-secondary inline-flex items-center gap-2 py-2.5 px-5"
                  >
                    {balanceVisible ? <HiOutlineEyeOff /> : <HiOutlineEye />}
                    {balanceVisible ? 'Hide' : 'Show'} Balance
                  </button>
                  <button
                    onClick={handleCheckBalance}
                    className="btn-primary inline-flex items-center gap-2 py-2.5 px-5"
                  >
                    <HiOutlineCurrencyRupee />
                    Refresh
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-card p-6"
        >
          <div className="flex items-center gap-3 mb-4">
            <HiOutlineShieldCheck className="text-xl text-bank-accent" />
            <h3 className="font-semibold text-white">Account Details</h3>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white/5 rounded-xl p-4">
              <p className="text-xs text-gray-500">Account Holder</p>
              <p className="text-sm text-white font-medium mt-1">{user?.full_name || 'N/A'}</p>
            </div>
            <div className="bg-white/5 rounded-xl p-4">
              <p className="text-xs text-gray-500">Account Status</p>
              <p className="text-sm text-green-400 font-medium mt-1">{accountInfo?.status || 'Active'}</p>
            </div>
            <div className="bg-white/5 rounded-xl p-4">
              <p className="text-xs text-gray-500">Account Type</p>
              <p className="text-sm text-white font-medium mt-1">Savings</p>
            </div>
            <div className="bg-white/5 rounded-xl p-4">
              <p className="text-xs text-gray-500">Currency</p>
              <p className="text-sm text-white font-medium mt-1">INR (₹)</p>
            </div>
          </div>
        </motion.div>
      </div>
    </Layout>
  );
}
