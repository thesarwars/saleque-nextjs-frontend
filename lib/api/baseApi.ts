
// import { axiosBaseQuery } from "@/helpers/axios/axiosBaseQuery";
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

import { API_PROXY_PREFIX } from "@/lib/api/config";

export const baseApi = createApi({
  reducerPath: "baseApi",
  baseQuery: fetchBaseQuery({
    baseUrl: API_PROXY_PREFIX,
    credentials: "include",
    prepareHeaders: async (headers) => {
      if (typeof document !== "undefined") {
        const match = document.cookie.match(/(?:^|; )accessToken=([^;]*)/);
        const token = match ? decodeURIComponent(match[1]) : null;
        if (token) {
          headers.set("Authorization", `Bearer ${token}`);
        }
      }
      return headers;
    },
  }),

  endpoints: () => ({}),
  tagTypes: ["Auth"],



});
