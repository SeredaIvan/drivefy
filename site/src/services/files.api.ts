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
      // The backend TransformInterceptor wraps the controller payload in an outer
      // `{ data: ... }`, so the real body is `{ data: { message, data: [{ path }] } }`.
      // Unwrap it here so consumers can read `response.data[0].path` directly.
      transformResponse: (response: { data: IUploadFilesResponse }) => response.data,
    }),
  }),
  overrideExisting: false,
});

export const { useUploadFilesMutation } = filesApi;
