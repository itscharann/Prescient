import { QueryClient, QueryFunction } from "@tanstack/react-query";

export class ApiError extends Error {
  public response: Response;
  
  constructor(response: Response, message?: string) {
    super(message || `API Error: ${response.status} ${response.statusText}`);
    this.response = response;
    this.name = 'ApiError';
  }
}

async function throwIfResNotOk(res: Response) {
  if (!res.ok) {
    throw new ApiError(res);
  }
}

export async function apiRequest(
  method: string,
  url: string,
  data?: unknown | undefined,
  formData?: FormData | undefined,
): Promise<Response> {
  // Determine if we're sending JSON data or FormData
  const options: RequestInit = {
    method,
    credentials: "include",
  };

  if (formData) {
    // FormData should be sent without setting Content-Type
    // The browser will set it automatically with the correct boundary
    options.body = formData;
  } else if (data) {
    options.headers = { "Content-Type": "application/json" };
    options.body = JSON.stringify(data);
  }

  const res = await fetch(url, options);
  await throwIfResNotOk(res);
  return res;
}

type UnauthorizedBehavior = "returnNull" | "throw";
export const getQueryFn: <T>(options: {
  on401: UnauthorizedBehavior;
}) => QueryFunction<T> =
  ({ on401: unauthorizedBehavior }) =>
  async ({ queryKey }) => {
    const res = await fetch(queryKey[0] as string, {
      credentials: "include",
    });

    if (unauthorizedBehavior === "returnNull" && res.status === 401) {
      return null;
    }

    await throwIfResNotOk(res);
    return await res.json();
  };

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: getQueryFn({ on401: "throw" }),
      refetchInterval: false,
      refetchOnWindowFocus: false,
      staleTime: Infinity,
      retry: false,
    },
    mutations: {
      retry: false,
    },
  },
});
