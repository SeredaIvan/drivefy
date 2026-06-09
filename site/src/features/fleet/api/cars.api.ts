import { api } from '@/services/api';
import { ApiTagTypes } from '@/services/tags.enum';
import { ICar, ICarBrand, ICarModel, ICarType, IFuelType, ITransmissionType } from "@common";
import { IPaginatedResponse, ICollectionResponse, IApiResponse } from "@common";
import { DisabledRangeType } from "@common/enums";

export interface ICarDisabledRange {
  dateFrom: string;
  dateTo: string;
  type: DisabledRangeType;
}

export interface ICreateCarRequest {
  brandId: number;
  modelId: number;
  companyId: number;
  year: number;
  licensePlate: string;
  typeId: number;
  pickupPointId: number;
  dailyPrice: string;
  status: string;
  engineCapacity?: number;
  fuelTypeId: number;
  transmissionTypeId: number;
  insuranceId?: number;
  mileage?: number;
  nextMaintenanceMileage?: number;
  nextMaintenanceDate?: string;
  insuranceCompanyName?: string;
  insurancePolicyNumber?: string;
  insuranceExpiryDate?: string;
  images?: string[];
}

export interface IUpdateCarRequest {
  id: string;
  body: Partial<ICreateCarRequest>;
}

export const fleetApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getPopularCarsByCity: builder.query<ICollectionResponse<ICar>, number>({
      query: (cityId) => `/cars/popular/city/${cityId}`,
      providesTags: (result) =>
        result?.items
          ? [
              ...result.items.map(({ id }) => ({ type: ApiTagTypes.CAR as const, id })),
              { type: ApiTagTypes.CAR, id: 'CITY_POPULAR' },
            ]
          : [{ type: ApiTagTypes.CAR, id: 'CITY_POPULAR' }],
    }),
    
    getFleet: builder.query<IPaginatedResponse<ICar>, Record<string, any>>({
      query: (params) => ({
        url: '/cars',
        params,
      }),
      providesTags: (result) =>
        result
          ? [
              ...result.items.map(({ id }) => ({ type: ApiTagTypes.CAR as const, id })),
              { type: ApiTagTypes.CAR, id: 'LIST' },
            ]
          : [{ type: ApiTagTypes.CAR, id: 'LIST' }],
    }),

    createCar: builder.mutation<IApiResponse<ICar>, ICreateCarRequest>({
      query: (body) => ({
        url: '/cars',
        method: 'POST',
        body,
      }),
      invalidatesTags: [{ type: ApiTagTypes.CAR, id: 'LIST' }],
    }),

    updateCar: builder.mutation<IApiResponse<ICar>, IUpdateCarRequest>({
      query: ({ id, body }) => ({
        url: `/cars/${id}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: ApiTagTypes.CAR, id },
        { type: ApiTagTypes.CAR, id: 'LIST' },
      ],
    }),

    deleteCar: builder.mutation<void, string>({
      query: (id) => ({
        url: `/cars/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: [{ type: ApiTagTypes.CAR, id: 'LIST' }],
    }),

    getCarBrands: builder.query<ICollectionResponse<ICarBrand>, void>({
      query: () => '/car-brands',
      providesTags: [{ type: ApiTagTypes.CAR, id: 'BRANDS' }],
    }),

    getCarModels: builder.query<ICollectionResponse<ICarModel>, string | number | number[] | void>({
      query: (brandId) => ({
        url: '/car-models',
        params: brandId ? { brandId } : {},
      }),
      providesTags: [{ type: ApiTagTypes.CAR, id: 'MODELS' }],
    }),

    getCarTypes: builder.query<ICollectionResponse<ICarType>, void>({
      query: () => '/car-types',
      providesTags: [{ type: ApiTagTypes.CAR, id: 'TYPES' }],
    }),

    getFuelTypes: builder.query<ICollectionResponse<IFuelType>, void>({
      query: () => '/fuel-types',
      providesTags: [{ type: ApiTagTypes.CAR, id: 'FUEL_TYPES' }],
    }),

    getTransmissionTypes: builder.query<ICollectionResponse<ITransmissionType>, void>({
      query: () => '/transmission-types',
      providesTags: [{ type: ApiTagTypes.CAR, id: 'TRANSMISSION_TYPES' }],
    }),

    getCarDisabledRanges: builder.query<ICarDisabledRange[], string>({
      query: (id) => `/cars/${id}/disabled-ranges`,
      transformResponse: (response: ICollectionResponse<ICarDisabledRange>) => response.items,
      providesTags: (result, error, id) => [{ type: ApiTagTypes.CAR, id: `DISABLED_RANGES_${id}` }],
    }),

    trackCarView: builder.mutation<void, string>({
      query: (id) => ({
        url: `/cars/${id}/view`,
        method: 'POST',
      }),
    }),

    createMaintenanceRecord: builder.mutation<IApiResponse<any>, any>({
      query: (body) => ({
        url: '/maintenance-records',
        method: 'POST',
        body,
      }),
      invalidatesTags: (result, error, arg) => [
        { type: ApiTagTypes.CAR, id: `DISABLED_RANGES_${arg.carId}` },
        { type: ApiTagTypes.CAR, id: arg.carId },
        { type: ApiTagTypes.CAR, id: 'LIST' }
      ],
    }),

    uploadCarImages: builder.mutation<{ message: string; data: { path: string }[] }, FormData>({
      query: (body) => ({
        url: '/files',
        method: 'POST',
        body,
      }),
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetPopularCarsByCityQuery,
  useGetFleetQuery,
  useCreateCarMutation,
  useUpdateCarMutation,
  useDeleteCarMutation,
  useGetCarBrandsQuery,
  useGetCarModelsQuery,
  useGetCarTypesQuery,
  useGetFuelTypesQuery,
  useGetTransmissionTypesQuery,
  useGetCarDisabledRangesQuery,
  useTrackCarViewMutation,
  useCreateMaintenanceRecordMutation,
  useUploadCarImagesMutation,
} = fleetApi;
