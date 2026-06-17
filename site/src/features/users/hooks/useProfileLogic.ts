import { useDispatch } from 'react-redux';
import { useRouter } from 'next/navigation';
import { useLogoutMutation } from '@/features/auth/api/auth.api';
import { logout as logoutAction, setUser } from '@/store/auth.slice';
import { apiUtil } from '@/services/api';
import { AuthService } from '@/features/auth/services/auth.service';
import { useUpdateProfileMutation } from '@/features/employees/api/employees.api';
import { useUploadFilesMutation } from '@/services/files.api';
import { message } from 'antd';
import { IEmployee } from '@common';

export const useProfileLogic = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const [logoutServer, { isLoading: isLoggingOut }] = useLogoutMutation();
  const [updateProfile, { isLoading: isUpdating }] = useUpdateProfileMutation();
  const [uploadFiles, { isLoading: isUploading }] = useUploadFilesMutation();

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

  const handleUpdateProfile = async (data: Partial<IEmployee> & { password?: string }) => {
    try {
      const response = await updateProfile(data).unwrap();
      dispatch(setUser(response.data));
      message.success('Профіль успішно оновлено');
    } catch (err) {
      message.error('Не вдалося оновити профіль');
      console.error(err);
    }
  };

  const handleAvatarUpload = async (file: File) => {
    const formData = new FormData();
    formData.append('files', file);
    formData.append('entity', 'users');

    try {
      const uploadRes = await uploadFiles(formData).unwrap();
      if (uploadRes.data?.[0]?.path) {
        await handleUpdateProfile({ avatarUrl: uploadRes.data[0].path });
      }
    } catch (err) {
      message.error('Помилка завантаження аватара');
      console.error(err);
    }
  };

  return {
    handleLogout,
    isLoggingOut,
    handleUpdateProfile,
    isUpdating,
    handleAvatarUpload,
    isUploading,
  };
};
