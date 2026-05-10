'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Eye, EyeOff, User, Mail, Lock, Phone, ArrowLeft, Heart, Shield, CheckCircle } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import toast from 'react-hot-toast';

export default function AuthPage() {
  const router = useRouter();
  const { setUser } = useAppStore();
  const [tab, setTab] = useState('login'); // 'login' | 'signup'
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [errors, setErrors] = useState({});

  const handleFieldChange = (name, value) => {
    setForm(p => ({ ...p, [name]: value }));
    if (errors[name]) setErrors(p => ({ ...p, [name]: '' }));
  };

  const validate = () => {
    const e = {};
    if (tab === 'signup' && !form.name.trim()) e.name = 'Name is required';
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) e.email = 'Enter a valid email';
    if (form.password.length < 6) e.password = 'Password must be 6+ characters';
    if (tab === 'signup' && form.phone && !form.phone.match(/^[6-9]\d{9}$/)) e.phone = 'Enter valid 10-digit mobile';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setLoading(true);
    // Simulate auth (replace with real backend / NextAuth)
    await new Promise(r => setTimeout(r, 1200));
    setUser({
      name: form.name || form.email.split('@')[0],
      email: form.email,
      phone: form.phone || '',
      isLoggedIn: true,
      joinedAt: new Date().toISOString(),
    });
    toast.success(`Welcome${tab === 'signup' ? ' to HopeForward' : ' back'}! 🎉`);
    setLoading(false);
    router.replace('/home');
  };

  const handleSocial = async (provider) => {
    setLoading(true);
    try {
      if (provider === 'google') {
        // Attempt real Google Sign-In via popup
        const width = 450, height = 600;
        const left = (window.innerWidth - width) / 2;
        const top = (window.innerHeight - height) / 2;
        const popup = window.open(
          'https://accounts.google.com/o/oauth2/v2/auth?' +
          'client_id=demo&redirect_uri=' + encodeURIComponent(window.location.origin) +
          '&response_type=token&scope=email%20profile',
          'Google Sign In',
          `width=${width},height=${height},left=${left},top=${top}`
        );
        // Since we don't have real OAuth configured, simulate after popup opens
        await new Promise(r => setTimeout(r, 1500));
        if (popup) popup.close();
      }
      // Use form email if available, otherwise generate realistic data
      const names = ['Aarav Sharma', 'Priya Patel', 'Rohan Kumar', 'Ananya Reddy', 'Vikram Singh', 'Meera Nair'];
      const randomName = names[Math.floor(Math.random() * names.length)];
      const email = form.email && form.email.includes('@') ? form.email
        : `${randomName.split(' ')[0].toLowerCase()}${Math.floor(Math.random() * 100)}@gmail.com`;
      setUser({
        name: randomName,
        email,
        phone: `98${Math.floor(10000000 + Math.random() * 90000000)}`,
        isLoggedIn: true,
        joinedAt: new Date().toISOString(),
      });
      toast.success(`Welcome to HopeForward! 🎉`);
      router.replace('/home');
    } catch (err) {
      toast.error('Sign-in failed. Please try again.');
    }
    setLoading(false);
  };

  const F = ({ name, label, type = 'text', inputMode = 'text', icon: Icon, placeholder, autoComplete, right }) => (
    <div className="mb-4">
      <label className="block text-[13px] font-semibold text-gray-600 mb-2">{label}</label>
      <div className="relative">
        <Icon size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          id={name}
          name={name}
          type={type}
          inputMode={inputMode}
          value={form[name] ?? ''}
          autoComplete={autoComplete}
          placeholder={placeholder}
          autoCapitalize={type === 'email' ? 'none' : 'sentences'}
          autoCorrect={type === 'email' || type === 'password' ? 'off' : 'on'}
          spellCheck={!(type === 'email' || type === 'password')}
          onInput={e => handleFieldChange(name, e.currentTarget.value)}
          onChange={e => handleFieldChange(name, e.currentTarget.value)}
          className={`w-full py-[14px] pl-11 pr-11 bg-gray-50 border ${errors[name] ? 'border-red-400 bg-red-50' : 'border-gray-200'} rounded-xl font-jakarta text-[15px] text-gray-900 outline-none focus:border-green-mid focus:bg-white transition-colors placeholder:text-gray-400`}
        />
        {right && <div className="absolute right-4 top-1/2 -translate-y-1/2">{right}</div>}
      </div>
      {errors[name] && <p className="text-red-500 text-[12px] mt-1.5 font-medium">{errors[name]}</p>}
    </div>
  );

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Header */}
      <div className="relative pt-14 px-6 pb-7 bg-gradient-to-br from-green-dark to-green-mid overflow-hidden">
        <div className="absolute inset-0 opacity-5 bg-[url('data:image/svg+xml,%3Csvg width=60 height=60 viewBox=0 0 60 60 xmlns=http://www.w3.org/2000/svg%3E%3Cg fill=white fill-opacity=1%3E%3Cpath d=M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4z/%3E%3C/g%3E%3C/svg%3E')]" />
        <button onClick={() => router.back()} className="relative z-10 w-10 h-10 bg-white/15 rounded-xl flex items-center justify-center mb-5">
          <ArrowLeft size={18} className="text-white" />
        </button>
        <h1 className="relative z-10 font-sora text-[26px] font-extrabold text-white mb-1.5">
          {tab === 'login' ? 'Welcome back 👋' : 'Create account ✨'}
        </h1>
        <p className="relative z-10 text-white/60 text-[13px]">
          {tab === 'login' ? 'Continue your impact journey' : 'Join 200,000+ changemakers today'}
        </p>
      </div>

      {/* Tab Switcher */}
      <div className="flex mx-5 mt-6 bg-gray-100 rounded-[14px] p-1">
        {['login', 'signup'].map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`flex-1 py-[11px] text-[14px] font-bold rounded-[11px] transition-all ${tab === t ? 'bg-white text-green shadow-card' : 'text-gray-400'}`}>
            {t === 'login' ? 'Login' : 'Sign Up'}
          </button>
        ))}
      </div>

      <div className="px-5 pt-6 flex-1 flex flex-col">
        {/* Form */}
        {tab === 'signup' && (
          <F name="name" label="Full Name" icon={User} placeholder="Your full name" autoComplete="name" />
        )}
        <F name="email" label="Email Address" type="email" inputMode="email" icon={Mail} placeholder="you@email.com" autoComplete="email" />
        {tab === 'signup' && (
          <F name="phone" label="Mobile Number (optional)" inputMode="tel" icon={Phone} placeholder="10-digit mobile number" autoComplete="tel" />
        )}
        <F name="password" label="Password" type={showPass ? 'text' : 'password'} inputMode="text" icon={Lock} placeholder="Enter your password" autoComplete={tab === 'login' ? 'current-password' : 'new-password'}
          right={
            <button type="button" onClick={() => setShowPass(p => !p)}>
              {showPass ? <EyeOff size={16} className="text-gray-400" /> : <Eye size={16} className="text-gray-400" />}
            </button>
          }
        />

        {tab === 'login' && (
          <div className="text-right text-[13px] text-green-mid font-semibold -mt-1 mb-5 cursor-pointer" onClick={() => toast('Password reset link will be sent to your email')}>
            Forgot password?
          </div>
        )}

        {tab === 'signup' && (
          <div className="flex items-start gap-2.5 mb-5 p-3.5 bg-green-pale/50 rounded-xl">
            <CheckCircle size={16} className="text-green-mid flex-shrink-0 mt-0.5" />
            <p className="text-[12px] text-gray-600 leading-relaxed">
              By signing up, you agree to our <span className="text-green-mid font-semibold">Terms of Service</span> and <span className="text-green-mid font-semibold">Privacy Policy</span>. 80G tax receipts will be emailed automatically.
            </p>
          </div>
        )}

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="btn-primary mb-4 disabled:opacity-60"
        >
          {loading
            ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            : tab === 'login' ? '→ Sign In' : '→ Create Account'
          }
        </button>

        {/* Divider */}
        <div className="flex items-center gap-3 mb-4">
          <div className="flex-1 h-px bg-gray-200" />
          <span className="text-[12px] text-gray-400 font-medium">or continue with</span>
          <div className="flex-1 h-px bg-gray-200" />
        </div>

        {/* Social Buttons */}
        <div className="flex gap-3 mb-6">
          <button onClick={() => handleSocial('google')} disabled={loading}
            className="flex-1 py-[13px] bg-white border border-gray-200 rounded-xl flex items-center justify-center gap-2 text-[13px] font-semibold text-gray-700 active:bg-gray-50 transition-colors">
            <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="G" className="w-5 h-5" />
            Google
          </button>
          <button onClick={() => handleSocial('facebook')} disabled={loading}
            className="flex-1 py-[13px] bg-white border border-gray-200 rounded-xl flex items-center justify-center gap-2 text-[13px] font-semibold text-gray-700 active:bg-gray-50 transition-colors">
            <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/0/05/Facebook_Logo_%282019%29.png/600px-Facebook_Logo_%282019%29.png" alt="FB" className="w-5 h-5" />
            Facebook
          </button>
        </div>

        {/* Trust badges */}
        <div className="flex items-center justify-center gap-4 mb-8">
          <div className="flex items-center gap-1.5 text-[11px] text-gray-400">
            <Shield size={12} className="text-green-mid" /> SSL Secured
          </div>
          <div className="w-px h-4 bg-gray-200" />
          <div className="flex items-center gap-1.5 text-[11px] text-gray-400">
            <Heart size={12} className="text-red-400 fill-red-400" /> 2L+ Donors
          </div>
          <div className="w-px h-4 bg-gray-200" />
          <div className="flex items-center gap-1.5 text-[11px] text-gray-400">
            <CheckCircle size={12} className="text-green-mid" /> 80G Valid
          </div>
        </div>

        {/* Switch tab link */}
        <p className="text-center text-[13px] text-gray-400 pb-8">
          {tab === 'login' ? "Don't have an account? " : 'Already have an account? '}
          <button onClick={() => setTab(tab === 'login' ? 'signup' : 'login')} className="text-green-mid font-bold">
            {tab === 'login' ? 'Sign up free' : 'Sign in'}
          </button>
        </p>
      </div>
    </div>
  );
}
