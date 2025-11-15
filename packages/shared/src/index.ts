export type Project = {
  id: string;
  name: string;
  description?: string | null;
  createdAt: string;
};

export type EndpointMock = {
  id: string;
  mockApiId: string;
  method: string;
  path: string;
  mode: 'FIXED' | 'RANDOM' | 'ERROR';
  statusCode?: number | null;
  responseBody?: unknown;
  errorBody?: unknown;
  latencyMs: number;
};

export type MockApi = {
  id: string;
  projectId: string;
  name: string;
  basePath: string;
  baseUrl: string;
  openapiRaw?: string;
  createdAt: string;
  endpoints?: EndpointMock[];
};
