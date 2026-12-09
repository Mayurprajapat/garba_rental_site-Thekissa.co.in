import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthModal from '../components/AuthModal';

export default function LoginPage() {
  const navigate = useNavigate();

  useEffect(() => {
    window.history.replaceState(null, '', '/login');
  }, []);

  return (
    <div className="editorial-page min-h-screen bg-[#f7f6ef]">
      <AuthModal open onClose={() => navigate('/', { replace: true })} />
    </div>
  );
}
