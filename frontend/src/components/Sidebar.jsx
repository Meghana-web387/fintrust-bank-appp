import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  HiOutlineHome,
  HiOutlineCreditCard,
  HiOutlineSwitchHorizontal,
  HiOutlineClipboardList,
  HiOutlineCog,
  HiOutlineLogout,
  HiOutlineShieldCheck,
  HiOutlineCurrencyRupee,
} from 'react-icons/hi';
import toast from 'react-hot-toast';

export default function Sidebar({ isOpen, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  const userLinks = [
    { to: '/dashboard', icon: HiOutlineHome, label: 'Dashboard' },
    { to: '/balance', icon: HiOutlineCurrencyRupee, label: 'Check Balance' },
    { to: '/transfer', icon: HiOutlineSwitchHorizontal, label: 'Transfer' },
    { to: '/transactions', icon: HiOutlineClipboardList, label: 'Transactions' },
  ];

  const adminLinks = [
    { to: '/admin', icon: HiOutlineShieldCheck, label: 'Admin Panel' },
  ];

  const links = user?.role === 'admin' ? [...userLinks, ...adminLinks] : userLinks;

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={onClose} />
      )}

      <aside
        className={`fixed top-0 left-0 z-50 h-full w-72 bg-[#1a1a2e] border-r border-white/5 
                    transform transition-transform duration-300 ease-in-out lg:translate-x-0
                    ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="flex flex-col h-full">
          <div className="p-6 border-b border-white/5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-bank-accent to-emerald-500 flex items-center justify-center">
                <HiOutlineCreditCard className="text-white text-xl" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-white">FinTrust</h1>
                <p className="text-xs text-gray-500">Digital Banking</p>
              </div>
            </div>
          </div>

          <div className="p-4 mx-4 mt-4 glass-card">
            <p className="text-sm text-gray-400">Welcome back,</p>
            <p className="text-white font-semibold truncate">{user?.full_name || user?.email}</p>
            <p className="text-xs text-bank-accent mt-1">{user?.account_number || 'N/A'}</p>
          </div>

          <nav className="flex-1 p-4 space-y-1 mt-2">
            {links.map(({ to, icon: Icon, label }) => (
              <NavLink
                key={to}
                to={to}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 
                  ${isActive
                    ? 'bg-bank-accent/10 text-bank-accent border border-bank-accent/20'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                  }`
                }
              >
                <Icon className="text-xl" />
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="p-4 border-t border-white/5">
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium 
                         text-red-400 hover:bg-red-500/10 hover:text-red-300 
                         transition-all duration-200 w-full"
            >
              <HiOutlineLogout className="text-xl" />
              Logout
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
