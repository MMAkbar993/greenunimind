import { baseApi } from "@/redux/api/baseApi";
import { TResponseRedux } from "@/types/global";

export interface IPublicEducator {
  _id: string;
  name: { firstName?: string; middleName?: string; lastName?: string } | string;
  profileImg?: string | null;
  bio?: string;
  specialization?: string;
  totalCourses: number;
  totalStudents: number;
  totalReviews: number;
  averageRating: number;
}

export interface IPublicEducatorCourse {
  _id: string;
  title: string;
  subtitle?: string;
  courseThumbnail?: string | null;
  coursePrice?: number;
  courseLevel?: string;
  averageRating?: number;
  totalReviews?: number;
  studentCount: number;
}

export interface IPublicEducatorProfile extends IPublicEducator {
  socialLinks?: { website?: string; linkedin?: string; youtube?: string };
  memberSince?: string;
  courses: IPublicEducatorCourse[];
}

export const publicTeacherApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Real educators who have at least one published course — used by the
    // homepage "Top Educators" section and the /educators page.
    getPublicEducators: builder.query<{ data: IPublicEducator[] }, void>({
      query: () => ({
        url: "/teachers/public",
        method: "GET",
      }),
      providesTags: ["educators"],
      transformResponse: (response: TResponseRedux<IPublicEducator[]>) => ({
        data: response.data || [],
      }),
    }),
    getPublicEducator: builder.query<{ data: IPublicEducatorProfile }, string>({
      query: (teacherId) => ({
        url: `/teachers/public/${teacherId}`,
        method: "GET",
      }),
      providesTags: ["educators"],
      transformResponse: (response: TResponseRedux<IPublicEducatorProfile>) => ({
        data: response.data as IPublicEducatorProfile,
      }),
    }),
  }),
});

export const { useGetPublicEducatorsQuery, useGetPublicEducatorQuery } = publicTeacherApi;
