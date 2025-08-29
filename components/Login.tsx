import React, { useState, useEffect, useCallback } from 'react';
import { User, SystemSettings } from '../types';

declare var jwt_decode: any;

interface LoginProps {
  onLogin: (user: User) => void;
  onGoogleLogin: (googleUser: {firstName: string, lastName: string, email: string}) => void;
  loginError: string;
  users: User[];
  systemSettings: SystemSettings;
  isEmailConfigured: boolean;
}

const Login: React.FC<LoginProps> = ({ onLogin, onGoogleLogin, loginError, users, systemSettings, isEmailConfigured }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleCredentialResponse = useCallback((response: any) => {
    try {
      const decoded: { email: string, given_name: string, family_name: string, name: string } = jwt_decode(response.credential);
      onGoogleLogin({
        email: decoded.email,
        firstName: decoded.given_name || decoded.name.split(' ')[0], // Fallback for different google account types
        lastName: decoded.family_name || decoded.name.split(' ').slice(1).join(' '),
      });
    } catch (e) {
      console.error("Error decoding Google credential:", e);
      setError("Failed to process Google login. Please try again.");
    }
  }, [onGoogleLogin]);

  useEffect(() => {
    if (systemSettings.enableGoogleLogin && systemSettings.googleClientId) {
      const google = (window as any).google;
      if (google) {
        google.accounts.id.initialize({
          client_id: systemSettings.googleClientId,
          callback: handleCredentialResponse,
        });

        const parent = document.getElementById('google-signin-button');
        if (parent) {
            // Clear previous button before rendering a new one
            while(parent.firstChild) {
                parent.removeChild(parent.firstChild);
            }
            google.accounts.id.renderButton(
                parent,
                { theme: 'outline', size: 'large', type: 'standard', text: 'signin_with', width: '334' }
            );
        }
      }
    }
  }, [systemSettings.enableGoogleLogin, systemSettings.googleClientId, handleCredentialResponse]);


  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const foundUser = users.find(user => user.email.toLowerCase() === email.toLowerCase());

    if (foundUser && foundUser.password === password) {
      setError('');
      onLogin(foundUser);
    } else {
      setError('Invalid email or password. Please try again.');
    }
  };


  return (
    <div className="flex flex-col items-center justify-center h-screen">
      <div className="w-full max-w-md bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-2xl">
        <div className="text-center">
           {systemSettings.appLogoUrl ? (
                <img src={systemSettings.appLogoUrl} alt="App Logo" className="mx-auto h-16 w-auto mb-4" />
           ) : (
                <div className="mx-auto h-16 w-16 bg-slate-100 dark:bg-slate-700 rounded-full flex items-center justify-center mb-4">
                     <i className="fa-solid fa-file-lines text-3xl text-slate-400 dark:text-slate-500"></i>
                </div>
           )}
          <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-100 mb-2">{systemSettings.appName}</h1>
          <p className="text-slate-600 dark:text-slate-400 mb-6">Please sign in to continue</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              Email address
            </label>
            <div className="mt-1">
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="appearance-none block w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-white dark:bg-slate-700"
              />
            </div>
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              Password
            </label>
            <div className="mt-1">
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="appearance-none block w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-white dark:bg-slate-700"
              />
            </div>
          </div>
          
          <div className="flex items-center justify-between">
             {systemSettings.allowSelfSignup ? (
                <div className="text-sm">
                    <button
                        type="button"
                        onClick={() => alert('Self sign-up is enabled. This link would go to a registration page.')}
                        className="font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300"
                    >
                        Create an account
                    </button>
                </div>
             ) : (
                <div></div> // Placeholder for alignment
             )}
            <div className="text-sm">
              <button
                type="button"
                onClick={() => {
                    if (isEmailConfigured) {
                        alert('Password reset functionality would require a backend, but the email service is configured.');
                    } else {
                        alert('The email service has not been configured by an administrator. Password resets are disabled.');
                    }
                }}
                className="font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300"
              >
                Lost your password?
              </button>
            </div>
          </div>

          <div>
            <button
              type="submit"
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Sign in
            </button>
          </div>
        </form>
        {systemSettings.enableGoogleLogin && (
            <>
                <div className="my-6 flex items-center">
                    <div className="flex-grow border-t border-slate-300 dark:border-slate-600"></div>
                    <span className="flex-shrink mx-4 text-slate-400 dark:text-slate-500">OR</span>
                    <div className="flex-grow border-t border-slate-300 dark:border-slate-600"></div>
                </div>
                <div>
                   {systemSettings.googleClientId ? (
                       <div id="google-signin-button" className="flex justify-center"></div>
                   ) : (
                       <p className="text-xs text-center text-slate-500 dark:text-slate-400">
                           Google Login is enabled, but the Client ID has not been configured by an administrator.
                       </p>
                   )}
                </div>
            </>
        )}
        {(error || loginError) && <p className="mt-4 text-sm text-red-600 dark:text-red-400 text-center">{error || loginError}</p>}
      </div>
    </div>
  );
};

export default Login;