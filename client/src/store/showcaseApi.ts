import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { DemoItem } from "../../../shared/showcaseTypes";

export const showcaseApi = createApi({
  reducerPath: "showcaseApi",
  baseQuery: fetchBaseQuery({
    baseUrl: "/api/trpc/",
    prepareHeaders: (headers) => {
      headers.set("content-type", "application/json");
      return headers;
    },
  }),
  tagTypes: ["DemoItems", "Stats"],
  endpoints: (builder) => ({
    getDemoItems: builder.query<DemoItem[], { limit?: number }>({
      query: ({ limit = 10 } = {}) => ({
        url: `showcase.demoData.items?input=${encodeURIComponent(JSON.stringify({ limit }))}`,
        method: "GET",
      }),
      transformResponse: (response: unknown) => {
        const r = response as { result: { data: { json: DemoItem[] } | DemoItem[] } };
        const data = r?.result?.data;
        if (Array.isArray(data)) return data;
        if (data && typeof data === "object" && "json" in data) return (data as { json: DemoItem[] }).json;
        return [];
      },
      providesTags: ["DemoItems"],
    }),
    getStats: builder.query<
      {
        totalHooks: number;
        totalComponents: number;
        immutableComponents: number;
        monadicComponents: number;
        categories: string[];
      },
      void
    >({
      query: () => "showcase.demoData.stats",
      transformResponse: (response: unknown) => {
        const r = response as { result: { data: { json?: { totalHooks: number; totalComponents: number; immutableComponents: number; monadicComponents: number; categories: string[] }; totalHooks?: number; totalComponents?: number; immutableComponents?: number; monadicComponents?: number; categories?: string[] } } };
        const data = r?.result?.data;
        if (data && "json" in data && data.json) return data.json;
        return data as { totalHooks: number; totalComponents: number; immutableComponents: number; monadicComponents: number; categories: string[] };
      },
      providesTags: ["Stats"],
    }),
  }),
});

export const { useGetDemoItemsQuery, useGetStatsQuery } = showcaseApi;
