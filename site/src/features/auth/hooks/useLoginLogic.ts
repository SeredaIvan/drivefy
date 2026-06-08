import { message } from 'antd';
import { useRouter } from 'next/navigation';
import { useDispatch } from 'react-redux';
import { useLoginMutation } from '../api/auth.api';
import { setCredentials } from '@/store/auth.slice';
import { AuthService } from '../services/auth.service';
import { ILoginRequest, formatApiError } from "@common";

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
      message.error(formatApiError(err, 'Помилка при вході. Перевірте дані.'));
    }
  };

  return {
    handleLogin,
    isLoading,
  };
};
