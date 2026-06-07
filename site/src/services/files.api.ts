import { api } from './api';

export interface IUploadFilesResponse {
  message: string;
  data: { path: string }[];
}

export const filesApi = api.injectEndpoints({
  endpoints: (builder) => ({
    uploadFiles: builder.mutation<IUploadFilesResponse, FormData>({
      query: (formData) => ({
        url: '/files',
        method: 'POST',
        body: formData,
      }),
    }),
  }),
  overrideExisting: false,
});

export const { useUploadFilesMutation } = filesApi;
