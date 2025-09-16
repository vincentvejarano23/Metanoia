import React, { useState } from 'react';
import { EyeIcon, EyeSlashIcon } from './Icons';

interface LoginViewProps {
  onLogin: (user: string, pass: string) => void;
  error: string | null;
}

const LoginView: React.FC<LoginViewProps> = ({ onLogin, error }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin(username, password);
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-black">
      <div className="w-full max-w-sm p-8 space-y-6 bg-zinc-950/50 rounded-md shadow-lg border border-zinc-800">
        <div className="text-center">
          <h1 className="text-3xl font-bold font-display text-white">Accede a tu Ciudadela</h1>
          <p className="text-gray-300">La disciplina es el camino</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label
              htmlFor="username"
              className="block text-sm font-bold text-gray-200"
            >
              Usuario
            </label>
            <input
              id="username"
              name="username"
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="mt-1 block w-full px-3 py-2 bg-zinc-900 border border-zinc-700 rounded-md text-sm shadow-sm placeholder-gray-400 text-white
                         focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
              placeholder="Tu nombre de guerra"
            />
          </div>
          <div>
            <label
              htmlFor="password"
              className="block text-sm font-bold text-gray-200"
            >
              Contraseña
            </label>
            <div className="relative mt-1">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full px-3 py-2 bg-zinc-900 border border-zinc-700 rounded-md text-sm shadow-sm placeholder-gray-400 text-white
                            focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 pr-10"
                  placeholder="Tu código de acceso"
                />
                <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-400 hover:text-gray-200"
                    aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                >
                    {showPassword ? <EyeSlashIcon /> : <EyeIcon />}
                </button>
            </div>
          </div>

          {error && <p className="text-sm text-center text-red-300 bg-red-900/50 p-2 rounded-md">{error}</p>}

          <div>
            <button
              type="submit"
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-bold text-white bg-amber-600 hover:bg-amber-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 focus:ring-offset-zinc-950"
            >
              Entrar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LoginView;