import { message } from 'antd';
import { useRouter } from 'next/navigation';
import { useRegisterMutation, useRegisterBusinessMutation } from '../api/auth.api';
import { useCreateCompanyMutation } from '../api/companies.api';
import {
  IRegisterRequest,
  IRegisterBusinessRequest,
  ICreateCompanyRequest,
  formatApiError,
} from '@common';

export const useRegisterLogic = () => {
  const router = useRouter();
  const [register, { isLoading: isRegistering }] = useRegisterMutation();
  const [registerBusiness, { isLoading: isRegisteringBusiness }] = useRegisterBusinessMutation();
  const [createCompany, { isLoading: isCreatingCompany }] = useCreateCompanyMutation();

  const handleRegister = async (values: IRegisterRequest) => {
    try {
      await register(values).unwrap();
      message.success('Реєстрація успішна! Тепер ви можете увійти.');
      router.push('/login');
    } catch (err: unknown) {
      message.error(formatApiError(err, 'Помилка при реєстрації.'));
    }
  };

  const handleRegisterBusiness = async (values: IRegisterBusinessRequest) => {
    try {
      await registerBusiness(values).unwrap();
      message.success('Реєстрація бізнесу успішна! Тепер ви можете увійти.');
      router.push('/login');
    } catch (err: unknown) {
      message.error(formatApiError(err, 'Помилка при реєстрації бізнесу.'));
    }
  };

  const handleCreateCompany = async (values: ICreateCompanyRequest) => {
    try {
      await createCompany(values).unwrap();
      message.success('Компанію успішно створено!');
      router.push('/workspace');
    } catch (err: unknown) {
      message.error(formatApiError(err, 'Помилка при створенні компанії.'));
    }
  };

  return {
    handleRegister,
    handleRegisterBusiness,
    handleCreateCompany,
    isRegistering,
    isRegisteringBusiness,
    isCreatingCompany,
    isLoading: isRegistering || isRegisteringBusiness || isCreatingCompany,
  };
};
