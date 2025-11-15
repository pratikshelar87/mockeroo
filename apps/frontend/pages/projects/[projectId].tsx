import Link from 'next/link';
import { useRouter } from 'next/router';
import { FormEvent, useEffect, useState } from 'react';
import type { MockApi, Project } from '@mockeroo/shared';
import { Card } from '../../components/Card';
import { createMockApi, getProject, listMockApis } from '../../lib/api';

type ProjectWithMocks = Project & { mockApis?: MockApi[] };

export default function ProjectDetailPage() {
  const router = useRouter();
  const { projectId } = router.query as { projectId?: string };
  const [project, setProject] = useState<ProjectWithMocks | null>(null);
  const [mockApis, setMockApis] = useState<MockApi[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: '', source: 'url', url: '', json: '' });
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (projectId) {
      loadData(projectId);
    }
  }, [projectId]);

  async function loadData(id: string) {
    try {
      setLoading(true);
      const [proj, mocks] = await Promise.all([getProject(id), listMockApis(id)]);
      setProject(proj);
      setMockApis(mocks);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateMock(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!projectId) return;
    try {
      await createMockApi({
        project_id: projectId,
        name: form.name,
        openapi_source_type: form.source === 'url' ? 'url' : 'json',
        openapi_url: form.source === 'url' ? form.url : undefined,
        openapi_json: form.source === 'json' ? form.json : undefined
      });
      setForm({ name: '', source: 'url', url: '', json: '' });
      await loadData(projectId);
    } catch (err: any) {
      setError(err.message);
    }
  }

  if (!projectId) {
    return <p>Loading...</p>;
  }

  return (
    <div>
      <Card title="Project info">
        {loading && <p>Loading...</p>}
        {project && (
          <div>
            <h2>{project.name}</h2>
            <p>{project.description}</p>
            <p>Mock APIs: {mockApis.length}</p>
          </div>
        )}
        {error && <p className="error">{error}</p>}
      </Card>

      <Card title="Create mock API">
        <form onSubmit={handleCreateMock} className="stack">
          <label>
            Name
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </label>
          <label>
            Source
            <select value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })}>
              <option value="url">OpenAPI URL</option>
              <option value="json">OpenAPI JSON</option>
            </select>
          </label>
          {form.source === 'url' ? (
            <label>
              Spec URL
              <input value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} required />
            </label>
          ) : (
            <label>
              OpenAPI JSON
              <textarea
                rows={8}
                value={form.json}
                onChange={(e) => setForm({ ...form, json: e.target.value })}
                required
              />
            </label>
          )}
          <button type="submit">Create mock</button>
        </form>
      </Card>

      <Card title="Mock APIs">
        {mockApis.length === 0 && <p>No mock APIs yet.</p>}
        <ul className="list">
          {mockApis.map((mock) => (
            <li key={mock.id}>
              <Link href={`/mock-apis/${mock.id}`}>
                <strong>{mock.name}</strong>
                <p>{mock.baseUrl}</p>
              </Link>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
