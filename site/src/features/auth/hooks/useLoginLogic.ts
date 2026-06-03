import { message } from 'antd';
import { useRouter } from 'next/navigation';
import { useDispatch } from 'react-redux';
import { useLoginMutation } from '../api/auth.api';
import { setCredentials } from '@/store/auth.slice';
import { AuthService } from '../services/auth.service';
import { ILoginRequest, IApiError } from '@/common/types/api';

export const useLoginLogic = () => {
  const router = useRouter();
  const dispatch = useDispatch();
  const [login, { isLoading }] = useLoginMutation();

  const handleLogin = async (values: ILoginRequest) => {
    try {
      const response = await login(values).unwrap();
      
      if (response.data) {
        dispatch(setCredentials({
          user: response.data.user,
        }));
        
        message.success('Вхід успішний!');
        router.push('/workspace');
      }
    } catch (err: unknown) {
      const apiError = err as IApiError;
      message.error(apiError?.data?.message || 'Помилка при вході. Перевірте дані.');
    }
  };

  return {
    handleLogin,
    isLoading,
  };
};
