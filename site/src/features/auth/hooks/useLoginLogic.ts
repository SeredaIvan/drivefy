import { message } from 'antd';
import { useLoginMutation } from '../api/auth.api';
import { ILoginRequest, formatApiError } from '@common';

export const useLoginLogic = () => {
  const [login, { isLoading }] = useLoginMutation();

  const handleLogin = async (values: ILoginRequest) => {
    try {
      await login(values).unwrap();

      message.success('Вхід успішний!');

      window.location.assign('/');
    } catch (err: unknown) {
      message.error(formatApiError(err, 'Помилка при вході. Перевірте дані.'));
    }
  };

  return {
    handleLogin,
    isLoading,
  };
};
