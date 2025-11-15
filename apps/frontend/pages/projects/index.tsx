import Link from 'next/link';
import { FormEvent, useEffect, useState } from 'react';
import type { Project } from '@mockeroo/shared';
import { Card } from '../../components/Card';
import { createProject, listProjects } from '../../lib/api';

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: '', description: '' });
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadProjects();
  }, []);

  async function loadProjects() {
    try {
      setLoading(true);
      const data = await listProjects();
      setProjects(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      await createProject({ name: form.name, description: form.description });
      setForm({ name: '', description: '' });
      await loadProjects();
    } catch (err: any) {
      setError(err.message);
    }
  }

  return (
    <div>
      <Card title="Create a project">
        <form onSubmit={handleSubmit} className="stack">
          <label>
            Name
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </label>
          <label>
            Description
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={3}
            />
          </label>
          <button type="submit">Create project</button>
          {error && <p className="error">{error}</p>}
        </form>
      </Card>

      <Card title="Projects">
        {loading && <p>Loading...</p>}
        {!loading && projects.length === 0 && <p>No projects yet.</p>}
        <ul className="list">
          {projects.map((project) => (
            <li key={project.id}>
              <Link href={`/projects/${project.id}`}>
                <strong>{project.name}</strong>
                <p>{project.description}</p>
              </Link>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
