import { useDispatch } from 'react-redux';
import { useRouter } from 'next/navigation';
import { useLogoutMutation } from '@/features/auth/api/auth.api';
import { logout as logoutAction } from '@/store/auth.slice';
import { apiUtil } from '@/services/api';
import { AuthService } from '@/features/auth/services/auth.service';

export const useProfileLogic = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const [logoutServer, { isLoading: isLoggingOut }] = useLogoutMutation();

  const handleLogout = async () => {
    try {
      await logoutServer().unwrap();
    } catch (err) {
      console.error('Failed to logout on server:', err);
    } finally {
      // 1. Clear Local Storage
      AuthService.clearToken();

      // 2. Clear Redux Auth State
      dispatch(logoutAction());
      
      // 3. Reset RTK Query Cache
      dispatch(apiUtil.resetApiState());
      
      // 4. Navigate home
      router.push('/');
    }
  };

  return {
    handleLogout,
    isLoggingOut,
  };
};
