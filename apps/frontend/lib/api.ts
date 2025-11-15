import type { EndpointMock, MockApi, Project } from '@mockeroo/shared';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers || {})
    },
    ...init
  });
  if (!response.ok) {
    throw new Error(await response.text());
  }
  return response.json();
}

export function listProjects() {
  return request<Project[]>('/api/projects');
}

export function createProject(payload: { name: string; description?: string }) {
  return request<Project>('/api/projects', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

export function getProject(projectId: string) {
  return request<Project & { mockApis: MockApi[] }>(`/api/projects/${projectId}`);
}

export function createMockApi(payload: {
  project_id: string;
  name: string;
  openapi_source_type: 'url' | 'json';
  openapi_url?: string;
  openapi_json?: string;
}) {
  return request<MockApi>('/api/mock-apis', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

export function listMockApis(projectId: string) {
  return request<MockApi[]>(`/api/projects/${projectId}/mock-apis`);
}

export function getMockApi(mockApiId: string) {
  return request<MockApi & { endpoints: EndpointMock[] }>(`/api/mock-apis/${mockApiId}`);
}

export function updateEndpoint(endpointId: string, payload: Partial<{
  mode: 'FIXED' | 'RANDOM' | 'ERROR';
  status_code: number;
  response_body: unknown;
  error_body: unknown;
  latency_ms: number;
}>) {
  return request<EndpointMock>(`/api/endpoint-mocks/${endpointId}`, {
    method: 'PATCH',
    body: JSON.stringify(payload)
  });
}
