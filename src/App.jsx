import React, { createContext, useContext, useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import './App.css';

// Инициализация Supabase
const supabaseUrl = 'https://xdnbtvpkpojeaznubwie.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhkbmJ0dnBrcG9qZWF6bnVid2llIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA3NjM0ODEsImV4cCI6MjA3NjMzOTQ4MX0.WRimjM96FgFkheS50j7YwvKPVISBUEF9zRudp8NhSx4';
const supabase = createClient(supabaseUrl, supabaseKey);

// Auth Context
const AuthContext = createContext({});

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signUp = async (email, password) => {
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) throw error;
    return data;
  };

  const signIn = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  };

  return (
    <AuthContext.Provider value={{ user, loading, signUp, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

const useAuth = () => useContext(AuthContext);

// Login Page Component
const LoginPage = ({ onNavigate }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signIn } = useAuth();

  const handleSubmit = async () => {
    setError('');
    setLoading(true);

    try {
      await signIn(email, password);
      onNavigate('dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page login-page">
      <div className="container">
        <div className="header">
          <h1>Добро пожаловать</h1>
          <p>Войдите в свой аккаунт</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <div className="form-group">
          <label>Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSubmit()}
            placeholder="your@email.com"
          />
        </div>

        <div className="form-group">
          <label>Пароль</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSubmit()}
            placeholder="••••••••"
          />
        </div>

        <button className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
          {loading ? 'Загрузка...' : 'Войти'}
        </button>

        <div className="text-center">
          <p>
            Нет аккаунта?{' '}
            <button className="link" onClick={() => onNavigate('register')}>
              Зарегистрироваться
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

// Register Page Component
const RegisterPage = ({ onNavigate }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const { signUp } = useAuth();

  const handleSubmit = async () => {
    setError('');
    setSuccess('');

    if (password !== confirmPassword) {
      setError('Пароли не совпадают');
      return;
    }

    if (password.length < 6) {
      setError('Пароль должен быть минимум 6 символов');
      return;
    }

    setLoading(true);

    try {
      await signUp(email, password);
      setSuccess('Регистрация успешна! Если требуется подтверждение email, проверьте почту.');
      setTimeout(() => onNavigate('login'), 2000);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page register-page">
      <div className="container">
        <div className="header">
          <h1>Регистрация</h1>
          <p>Создайте новый аккаунт</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <div className="form-group">
          <label>Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="your@email.com"
          />
        </div>

        <div className="form-group">
          <label>Пароль</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />
        </div>

        <div className="form-group">
          <label>Подтвердите пароль</label>
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSubmit()}
            placeholder="••••••••"
          />
        </div>

        <button className="btn btn-purple" onClick={handleSubmit} disabled={loading}>
          {loading ? 'Загрузка...' : 'Зарегистрироваться'}
        </button>

        <div className="text-center">
          <p>
            Уже есть аккаунт?{' '}
            <button className="link link-purple" onClick={() => onNavigate('login')}>
              Войти
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

// Dashboard Page Component
const DashboardPage = ({ onNavigate }) => {
  const { user, signOut } = useAuth();

  const handleLogout = async () => {
    try {
      await signOut();
      onNavigate('login');
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  return (
    <div className="dashboard-page">
      <nav className="navbar">
        <div className="navbar-content">
          <h1>Dashboard</h1>
          <div className="navbar-buttons">
            <button className="btn-link" onClick={() => onNavigate('profile')}>
              Профиль
            </button>
            <button className="btn btn-red" onClick={handleLogout}>
              Выйти
            </button>
          </div>
        </div>
      </nav>

      <div className="dashboard-content">
        <div className="welcome-card">
          <h2>Привет, {user?.email}! 👋</h2>
          <p>Вы успешно авторизованы с помощью JWT токена от Supabase</p>

          <div className="cards-grid">
            <div className="info-card blue">
              <div className="icon">🔐</div>
              <h3>Безопасность</h3>
              <p>JWT токен защищен</p>
            </div>

            <div className="info-card green">
              <div className="icon">✅</div>
              <h3>Авторизация</h3>
              <p>Вход выполнен успешно</p>
            </div>

            <div className="info-card purple">
              <div className="icon">🚀</div>
              <h3>Supabase</h3>
              <p>Реальный бэкенд</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Profile Page Component
const ProfilePage = ({ onNavigate }) => {
  const { user, signOut } = useAuth();

  const handleLogout = async () => {
    try {
      await signOut();
      onNavigate('login');
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  return (
    <div className="profile-page">
      <nav className="navbar">
        <div className="navbar-content">
          <h1>Профиль</h1>
          <div className="navbar-buttons">
            <button className="btn-link" onClick={() => onNavigate('dashboard')}>
              Dashboard
            </button>
            <button className="btn btn-red" onClick={handleLogout}>
              Выйти
            </button>
          </div>
        </div>
      </nav>

      <div className="profile-content">
        <div className="profile-card">
          <div className="profile-header">
            <div className="avatar">{user?.email?.[0]?.toUpperCase()}</div>
            <div className="profile-info">
              <h2>{user?.email}</h2>
              <p>User ID: {user?.id}</p>
            </div>
          </div>

          <div className="info-item blue">
            <h3>Email</h3>
            <p>{user?.email}</p>
          </div>

          <div className="info-item green">
            <h3>User ID</h3>
            <p style={{ fontFamily: 'monospace', fontSize: '14px' }}>{user?.id}</p>
          </div>

          <div className="info-item purple">
            <h3>Дата создания</h3>
            <p>{new Date(user?.created_at).toLocaleString('ru-RU')}</p>
          </div>

          <div className="info-item orange">
            <h3>Последний вход</h3>
            <p>{new Date(user?.last_sign_in_at).toLocaleString('ru-RU')}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// Main App Component
function App() {
  const [currentPage, setCurrentPage] = useState('login');
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading) {
      if (user && currentPage === 'login') {
        setCurrentPage('dashboard');
      } else if (!user && (currentPage === 'dashboard' || currentPage === 'profile')) {
        setCurrentPage('login');
      }
    }
  }, [user, loading, currentPage]);

  if (loading) {
    return (
      <div className="loading-page">
        <div className="spinner"></div>
        <p className="loading-text">Загрузка...</p>
      </div>
    );
  }

  return (
    <AuthProvider>
      {currentPage === 'login' && <LoginPage onNavigate={setCurrentPage} />}
      {currentPage === 'register' && <RegisterPage onNavigate={setCurrentPage} />}
      {currentPage === 'dashboard' && user && <DashboardPage onNavigate={setCurrentPage} />}
      {currentPage === 'profile' && user && <ProfilePage onNavigate={setCurrentPage} />}
    </AuthProvider>
  );
}

export default App;