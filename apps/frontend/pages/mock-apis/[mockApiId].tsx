import { useRouter } from 'next/router';
import { FormEvent, useEffect, useMemo, useState } from 'react';
import type { EndpointMock, MockApi } from '@mockeroo/shared';
import { Card } from '../../components/Card';
import { getMockApi, updateEndpoint } from '../../lib/api';

export default function MockApiDetailPage() {
  const router = useRouter();
  const { mockApiId } = router.query as { mockApiId?: string };
  const [mockApi, setMockApi] = useState<(MockApi & { endpoints: EndpointMock[] }) | null>(null);
  const [selected, setSelected] = useState<EndpointMock | null>(null);
  const [form, setForm] = useState({ mode: 'RANDOM', statusCode: 200, latencyMs: 0, responseBody: '', errorBody: '' });
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (mockApiId) {
      loadMockApi(mockApiId);
    }
  }, [mockApiId]);

  useEffect(() => {
    if (selected) {
      setForm({
        mode: selected.mode,
        statusCode: selected.statusCode || 200,
        latencyMs: selected.latencyMs,
        responseBody: selected.responseBody ? JSON.stringify(selected.responseBody, null, 2) : '',
        errorBody: selected.errorBody ? JSON.stringify(selected.errorBody, null, 2) : ''
      });
    }
  }, [selected]);

  async function loadMockApi(id: string) {
    try {
      const data = await getMockApi(id);
      setMockApi(data);
    } catch (err: any) {
      setError(err.message);
    }
  }

  const sortedEndpoints = useMemo(() => {
    if (!mockApi?.endpoints) return [];
    return [...mockApi.endpoints].sort((a, b) => a.path.localeCompare(b.path));
  }, [mockApi]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected) return;
    try {
      const payload: any = {
        mode: form.mode,
        status_code: form.statusCode,
        latency_ms: form.latencyMs
      };
      if (form.mode === 'FIXED' && form.responseBody) {
        payload.response_body = JSON.parse(form.responseBody);
      }
      if (form.mode === 'ERROR' && form.errorBody) {
        payload.error_body = JSON.parse(form.errorBody);
      }
      await updateEndpoint(selected.id, payload);
      setSelected(null);
      if (mockApiId) {
        await loadMockApi(mockApiId);
      }
    } catch (err: any) {
      setError(err.message);
    }
  }

  return (
    <div>
      <Card title="Mock API">
        {mockApi ? (
          <div>
            <h2>{mockApi.name}</h2>
            <p>Base URL: {mockApi.baseUrl}</p>
            <p>Endpoints: {mockApi.endpoints?.length || 0}</p>
          </div>
        ) : (
          <p>Loading...</p>
        )}
        {error && <p className="error">{error}</p>}
      </Card>

      <Card title="Endpoints">
        <div className="table">
          <div className="table-row table-header">
            <span>Method</span>
            <span>Path</span>
            <span>Mode</span>
            <span>Status</span>
            <span>Latency</span>
            <span></span>
          </div>
          {sortedEndpoints.map((endpoint) => (
            <div key={endpoint.id} className="table-row">
              <span>{endpoint.method}</span>
              <span>{endpoint.path}</span>
              <span>{endpoint.mode}</span>
              <span>{endpoint.statusCode || 200}</span>
              <span>{endpoint.latencyMs} ms</span>
              <span>
                <button type="button" onClick={() => setSelected(endpoint)}>
                  Edit
                </button>
              </span>
            </div>
          ))}
        </div>
      </Card>

      {selected && (
        <div className="modal">
          <div className="modal-backdrop" onClick={() => setSelected(null)} />
          <div className="modal-content">
            <h3>
              Edit {selected.method} {selected.path}
            </h3>
            <form onSubmit={handleSubmit} className="stack">
              <label>
                Mode
                <select value={form.mode} onChange={(e) => setForm({ ...form, mode: e.target.value })}>
                  <option value="RANDOM">Random</option>
                  <option value="FIXED">Fixed</option>
                  <option value="ERROR">Error</option>
                </select>
              </label>
              <label>
                Status code
                <input
                  type="number"
                  value={form.statusCode}
                  onChange={(e) => setForm({ ...form, statusCode: Number(e.target.value) })}
                />
              </label>
              <label>
                Latency (ms)
                <input
                  type="number"
                  value={form.latencyMs}
                  onChange={(e) => setForm({ ...form, latencyMs: Number(e.target.value) })}
                />
              </label>
              {form.mode === 'FIXED' && (
                <label>
                  Response body (JSON)
                  <textarea
                    rows={6}
                    value={form.responseBody}
                    onChange={(e) => setForm({ ...form, responseBody: e.target.value })}
                  />
                </label>
              )}
              {form.mode === 'ERROR' && (
                <label>
                  Error body (JSON)
                  <textarea
                    rows={6}
                    value={form.errorBody}
                    onChange={(e) => setForm({ ...form, errorBody: e.target.value })}
                  />
                </label>
              )}
              <div className="modal-actions">
                <button type="button" onClick={() => setSelected(null)}>
                  Cancel
                </button>
                <button type="submit">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
