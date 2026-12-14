import { useState } from 'react';
import { X, Lock, Mail, User, Phone } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { shopApi } from '../api/shopApi';

export default function AuthModal() {
  const { authModal, closeAuthModal, openAuthModal, handleAuthSuccess } = useShop();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!authModal.open) return null;

  const isRegister = authModal.mode === 'register';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const payload = isRegister
        ? await shopApi.register({ name, email, phone, password })
        : await shopApi.login({ email, password });
      await handleAuthSuccess(payload);
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl">
        <button
          type="button"
          onClick={closeAuthModal}
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-900"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="bg-gradient-to-br from-slate-900 to-slate-800 px-6 py-6 text-white">
          <span className="inline-block rounded-full bg-[#d62736] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">
            ViLab Shop Account
          </span>
          <h3 className="mt-2 font-heading text-xl font-bold">
            {isRegister ? 'Create Your Shop Account' : 'Sign In to Continue'}
          </h3>
          <p className="mt-1 text-xs text-slate-300">
            Sign in with your ViLab Shop customer account to manage your cart and orders.
          </p>
        </div>

        <div className="p-6">
          <div className="mb-5 grid grid-cols-2 rounded-xl bg-slate-100 p-1 text-xs font-bold">
            <button
              type="button"
              onClick={() => {
                setError('');
                openAuthModal('login', authModal.pendingAction);
              }}
              className={`rounded-lg py-2 transition ${!isRegister ? 'bg-white text-[#d62736] shadow-sm' : 'text-slate-500'}`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setError('');
                openAuthModal('register', authModal.pendingAction);
              }}
              className={`rounded-lg py-2 transition ${isRegister ? 'bg-white text-[#d62736] shadow-sm' : 'text-slate-500'}`}
            >
              Create Account
            </button>
          </div>

          {error && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {isRegister && (
              <>
                <div className="relative">
                  <User className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full Name"
                    className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3.5 text-sm focus:border-[#d62736] focus:outline-none"
                  />
                </div>
                <div className="relative">
                  <Phone className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Phone Number"
                    className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3.5 text-sm focus:border-[#d62736] focus:outline-none"
                  />
                </div>
              </>
            )}

            <div className="relative">
              <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
              <input
                type={isRegister ? 'email' : 'text'}
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={isRegister ? 'Email address' : 'Email address or phone number'}
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3.5 text-sm focus:border-[#d62736] focus:outline-none"
              />
            </div>

            <div className="relative">
              <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3.5 text-sm focus:border-[#d62736] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#d62736] py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#b91c1c] disabled:opacity-60"
            >
              {loading && <i className="fa-solid fa-spinner fa-spin" />}
              <span>{isRegister ? 'Create Account & Continue' : 'Login to Shop'}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
