'use client';

import { useState } from 'react';
import { AuthContainer } from './AuthContainer';
import { LoginForm } from './LoginForm';
import { RegisterForm } from './RegisterForm';

export function AuthForm() {
  const [isLogin, setIsLogin] = useState(true);

  return (
    <AuthContainer>
      {isLogin ? (
        <LoginForm onSwitch={() => setIsLogin(false)} />
      ) : (
        <RegisterForm onSwitch={() => setIsLogin(true)} />
      )}
    </AuthContainer>
  );
}