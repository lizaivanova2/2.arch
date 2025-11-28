import { useSelector } from 'react-redux';

export default function useAuth() {
  const { user, tokens } = useSelector((state) => state.user);
  return {
    user,
    isAdmin: user?.role === 'admin',
    isAuthenticated: Boolean(tokens?.accessToken),
    tokens,
  };
}

