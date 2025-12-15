import { baseApi } from './baseApi';
import type { User, Role, Permission } from './authApi';

export interface UpdateProfileRequest {
  first_name?: string;
  last_name?: string;
  phone?: string;
  avatar?: File;
}

export interface ChangePasswordRequest {
  old_password: string;
  new_password: string;
  new_password_confirm: string;
}

export const userApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getProfile: builder.query<User, void>({
      query: () => '/users/me/',
      providesTags: ['User'],
    }),
    updateProfile: builder.mutation<User, UpdateProfileRequest>({
      query: (data) => {
        const formData = new FormData();
        Object.entries(data).forEach(([key, value]) => {
          if (value !== undefined) {
            formData.append(key, value);
          }
        });
        return {
          url: '/users/update_profile/',
          method: 'PUT',
          body: formData,
        };
      },
      invalidatesTags: ['User'],
    }),
    changePassword: builder.mutation<{ message: string }, ChangePasswordRequest>({
      query: (data) => ({
        url: '/users/change_password/',
        method: 'POST',
        body: data,
      }),
    }),
    getRoles: builder.query<Role[], void>({
      query: () => '/roles/',
      providesTags: ['Role'],
    }),
    getPermissions: builder.query<Permission[], void>({
      query: () => '/permissions/',
      providesTags: ['Permission'],
    }),
  }),
});

export const {
  useGetProfileQuery,
  useUpdateProfileMutation,
  useChangePasswordMutation,
  useGetRolesQuery,
  useGetPermissionsQuery,
} = userApi;

