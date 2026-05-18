const AuthUI = {
  toggleForm(mode) {
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const authTitle = document.getElementById('auth-title');
    const authSubtitle = document.getElementById('auth-subtitle');

    if (mode === 'register') {
      loginForm.style.display = 'none';
      registerForm.style.display = 'block';
      authTitle.textContent = 'Create Account';
      authSubtitle.textContent = 'Get started with CoverCraft AI';
    } else {
      registerForm.style.display = 'none';
      loginForm.style.display = 'block';
      authTitle.textContent = 'Welcome Back';
      authSubtitle.textContent = 'Sign in to continue';
    }
  }
};

const Auth = {
  API_URL: '/api/auth',

  init() {
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');

    if (loginForm) {
      loginForm.addEventListener('submit', this.handleLogin.bind(this));
    }
    if (registerForm) {
      registerForm.addEventListener('submit', this.handleRegister.bind(this));
    }
  },

  async handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    try {
      const res = await fetch(`${this.API_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      
      if (data.success) {
        localStorage.setItem('covercraft_token', data.token);
        localStorage.setItem('covercraft_user', JSON.stringify(data.user));
        window.location.href = 'index.html';
      } else {
        Toast.show(data.error || 'Login failed', true);
      }
    } catch (err) {
      console.error(err);
      Toast.show('Network error. Please try again.', true);
    }
  },

  async handleRegister(e) {
    e.preventDefault();
    const name = document.getElementById('reg-name').value;
    const email = document.getElementById('reg-email').value;
    const password = document.getElementById('reg-password').value;

    try {
      const res = await fetch(`${this.API_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password })
      });
      const data = await res.json();
      
      if (data.success) {
        localStorage.setItem('covercraft_token', data.token);
        localStorage.setItem('covercraft_user', JSON.stringify(data.user));
        window.location.href = 'index.html';
      } else {
        Toast.show(data.error || 'Registration failed', true);
      }
    } catch (err) {
      console.error(err);
      Toast.show('Network error. Please try again.', true);
    }
  },

  logout() {
    localStorage.removeItem('covercraft_token');
    localStorage.removeItem('covercraft_user');
    window.location.href = 'login.html';
  },

  checkAuth() {
    const token = localStorage.getItem('covercraft_token');
    if (!token) {
      window.location.href = 'login.html';
    }
  },
  
  getToken() {
    return localStorage.getItem('covercraft_token');
  },
  
  getUser() {
    const userStr = localStorage.getItem('covercraft_user');
    return userStr ? JSON.parse(userStr) : null;
  }
};

// Initialize if we are on the login page
if (document.getElementById('login-form')) {
  document.addEventListener('DOMContentLoaded', () => Auth.init());
}

// Global callback for Google Sign-In
window.handleGoogleCredential = async function(response) {
  try {
    const res = await fetch('/api/auth/google', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: response.credential })
    });
    const data = await res.json();
    
    if (data.success) {
      localStorage.setItem('covercraft_token', data.token);
      localStorage.setItem('covercraft_user', JSON.stringify(data.user));
      window.location.href = 'index.html';
    } else {
      Toast.show(data.error || 'Google login failed', true);
    }
  } catch (err) {
    console.error(err);
    Toast.show('Network error. Please try again.', true);
  }
};
