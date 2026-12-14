import React, { useMemo, useState } from 'react';
import { Plus, Search, Users, CalendarDays, Eye, Pencil, Trash2, X, UserRound, FolderKanban } from 'lucide-react';
import { AppShell } from '../../components/AppShell';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { Employee, Project, ProjectStatus } from '../../types/ems';

type ProjectForm = Omit<Project, 'id' | 'createdAt' | 'updatedAt'>;
const emptyForm: ProjectForm = {
  name: '', description: '', startDate: '', endDate: '', status: 'Planning', managerId: '', employeeIds: [],
};
const statusStyles: Record<ProjectStatus, string> = {
  'In Progress': 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Planning: 'bg-amber-50 text-amber-700 border-amber-200',
  'On Hold': 'bg-rose-50 text-rose-700 border-rose-200',
  Completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

export const ProjectsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { projects, employees, saveProject, deleteProject } = useAppData();
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const [viewing, setViewing] = useState<Project | null>(null);
  const [form, setForm] = useState<ProjectForm>(emptyForm);
  const [error, setError] = useState('');
  const isAdmin = currentUser?.role === 'admin';

  const visibleProjects = useMemo(() => {
    const mine = isAdmin ? projects : projects.filter((p) => p.employeeIds.includes(currentUser?.employeeId || ''));
    const q = search.trim().toLowerCase();
    return mine.filter((p) => [p.name, p.description, p.status, employeeName(p.managerId, employees)].join(' ').toLowerCase().includes(q));
  }, [projects, employees, search, isAdmin, currentUser?.employeeId]);

  function employeeName(id: string, list: Employee[]) {
    return list.find((e) => e.id === id)?.fullName || 'Not assigned';
  }
  const openCreate = () => { setEditing(null); setForm({ ...emptyForm }); setError(''); setShowForm(true); };
  const openEdit = (project: Project) => {
    setEditing(project);
    setForm({ name: project.name, description: project.description, startDate: project.startDate, endDate: project.endDate, status: project.status, managerId: project.managerId, employeeIds: [...project.employeeIds] });
    setError(''); setShowForm(true);
  };
  const toggleEmployee = (id: string) => setForm((f) => ({
    ...f, employeeIds: f.employeeIds.includes(id) ? f.employeeIds.filter((x) => x !== id) : [...f.employeeIds, id],
  }));
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!form.name.trim() || !form.startDate || !form.endDate || !form.managerId) {
      setError('Please complete the project name, dates, and project manager.'); return;
    }
    if (form.endDate < form.startDate) { setError('End date must be on or after the start date.'); return; }
    saveProject({ ...form, name: form.name.trim(), description: form.description.trim(), employeeIds: [...new Set(form.employeeIds)] }, editing?.id);
    setShowForm(false); setEditing(null);
  };
  const confirmDelete = (project: Project) => {
    if (window.confirm(`Delete "${project.name}"? This will remove this project's team assignments only.`)) deleteProject(project.id);
  };

  return (
    <AppShell title="Projects" searchValue={search} searchPlaceholder="Search projects..." onSearchChange={setSearch}>
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Project Workspace</h2>
            <p className="text-sm text-slate-500">{isAdmin ? 'Create projects and independently manage each project team.' : 'View projects you are assigned to and their team members.'}</p>
          </div>
          {isAdmin && <button onClick={openCreate} className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#4F46E5] px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"><Plus size={17}/> Add Project</button>}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="bg-white border border-slate-200 rounded-xl p-4"><p className="text-xs text-slate-500">Total Projects</p><p className="text-2xl font-bold text-slate-900 mt-1">{visibleProjects.length}</p></div>
          <div className="bg-white border border-slate-200 rounded-xl p-4"><p className="text-xs text-slate-500">In Progress</p><p className="text-2xl font-bold text-indigo-600 mt-1">{visibleProjects.filter(p => p.status === 'In Progress').length}</p></div>
          <div className="bg-white border border-slate-200 rounded-xl p-4"><p className="text-xs text-slate-500">Assigned Team Members</p><p className="text-2xl font-bold text-slate-900 mt-1">{visibleProjects.reduce((n,p) => n+p.employeeIds.length,0)}</p></div>
        </div>

        {visibleProjects.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
            <FolderKanban className="w-9 h-9 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-700">{search ? 'No projects found' : 'No projects yet'}</p>
            <p className="text-xs text-slate-500 mt-1">{search ? 'Try another search term.' : isAdmin ? 'Create your first project and assign its team.' : 'You are not assigned to a project yet.'}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            {visibleProjects.map((project) => {
              const team = employees.filter((e) => project.employeeIds.includes(e.id));
              return <article key={project.id} className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0"><p className="text-xs font-mono-num text-slate-400">{project.id}</p><h3 className="text-base font-semibold text-slate-900 mt-1">{project.name}</h3></div>
                  <span className={`text-xs font-medium px-2.5 py-1 rounded-full border whitespace-nowrap ${statusStyles[project.status]}`}>{project.status}</span>
                </div>
                <p className="text-sm text-slate-600">{project.description || 'No description provided.'}</p>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="flex items-center gap-2 text-slate-600"><CalendarDays size={15}/><span>{project.startDate} – {project.endDate}</span></div>
                  <div className="flex items-center gap-2 text-slate-600"><UserRound size={15}/><span>Manager: {employeeName(project.managerId, employees)}</span></div>
                </div>
                <div className="border-t border-slate-100 pt-3 space-y-2">
                  <div className="flex items-center justify-between"><p className="text-xs font-semibold text-slate-700 flex items-center gap-2"><Users size={15}/> Project Team</p><span className="text-xs font-semibold text-slate-500">{team.length} {team.length === 1 ? 'employee' : 'employees'}</span></div>
                  {team.length ? <div className="flex flex-wrap gap-2">{team.map((e) => <span key={e.id} className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-700"><span className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-semibold">{e.fullName.charAt(0)}</span>{e.fullName}</span>)}</div> : <p className="text-xs text-slate-400">No employees assigned.</p>}
                </div>
                <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-3">
                  <button onClick={() => setViewing(project)} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"><Eye size={14}/> View</button>
                  {isAdmin && <><button onClick={() => openEdit(project)} className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 px-3 py-2 text-xs font-medium text-indigo-700 hover:bg-indigo-50"><Pencil size={14}/> Edit / Manage Team</button><button onClick={() => confirmDelete(project)} className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50"><Trash2 size={14}/> Delete</button></>}
                </div>
              </article>;
            })}
          </div>
        )}
      </div>

      {(showForm || viewing) && <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-3 sm:p-6" onMouseDown={(e) => { if (e.target === e.currentTarget) { setShowForm(false); setViewing(null); } }}>
        <div role="dialog" aria-modal="true" className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl bg-white shadow-2xl">
          {showForm ? <>
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4"><div><h3 className="font-semibold text-slate-900">{editing ? 'Edit Project' : 'Create New Project'}</h3><p className="text-xs text-slate-500 mt-0.5">Project details and independent team assignments</p></div><button onClick={() => setShowForm(false)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100" aria-label="Close"><X size={18}/></button></div>
            <form onSubmit={submit} className="space-y-4 p-5">
              <div><label className="block text-xs font-semibold text-slate-700 mb-1.5">Project Name *</label><input required value={form.name} onChange={e => setForm({...form,name:e.target.value})} placeholder="e.g. Employee Portal Upgrade" className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"/></div>
              <div><label className="block text-xs font-semibold text-slate-700 mb-1.5">Description</label><textarea rows={3} value={form.description} onChange={e => setForm({...form,description:e.target.value})} placeholder="What is this project about?" className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"/></div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div><label className="block text-xs font-semibold text-slate-700 mb-1.5">Start Date *</label><input type="date" required value={form.startDate} onChange={e => setForm({...form,startDate:e.target.value})} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"/></div>
                <div><label className="block text-xs font-semibold text-slate-700 mb-1.5">End Date *</label><input type="date" required min={form.startDate || undefined} value={form.endDate} onChange={e => setForm({...form,endDate:e.target.value})} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"/></div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div><label className="block text-xs font-semibold text-slate-700 mb-1.5">Status</label><select value={form.status} onChange={e => setForm({...form,status:e.target.value as ProjectStatus})} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm">{(['Planning','In Progress','On Hold','Completed'] as ProjectStatus[]).map(s => <option key={s}>{s}</option>)}</select></div>
                <div><label className="block text-xs font-semibold text-slate-700 mb-1.5">Project Manager *</label><select required value={form.managerId} onChange={e => setForm({...form,managerId:e.target.value})} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"><option value="">Select manager</option>{employees.map(e => <option key={e.id} value={e.id}>{e.fullName} · {e.department}</option>)}</select></div>
              </div>
              <div className="rounded-xl border border-slate-200 p-3">
                <div className="flex items-center justify-between mb-2"><div><p className="text-sm font-semibold text-slate-800">Assign Employees</p><p className="text-xs text-slate-500">Select multiple people from the existing employee list.</p></div><span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">{form.employeeIds.length} selected</span></div>
                <div className="max-h-52 overflow-y-auto divide-y divide-slate-100">{employees.length ? employees.map(emp => <label key={emp.id} className="flex items-center gap-3 py-2.5 cursor-pointer"><input type="checkbox" checked={form.employeeIds.includes(emp.id)} onChange={() => toggleEmployee(emp.id)} className="h-4 w-4 accent-indigo-600"/><span className="min-w-0 flex-1"><span className="block text-sm font-medium text-slate-700">{emp.fullName}</span><span className="block text-xs text-slate-400">{emp.employeeCode} · {emp.department} · {emp.designation}</span></span><span className="text-xs text-slate-400">{emp.employmentStatus}</span></label>) : <p className="py-4 text-sm text-slate-500">No employees available. Add employees first.</p>}</div>
              </div>
              {error && <p className="text-sm text-rose-600">{error}</p>}
              <div className="flex justify-end gap-2 border-t border-slate-100 pt-4"><button type="button" onClick={() => setShowForm(false)} className="rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-600">Cancel</button><button type="submit" className="rounded-lg bg-[#4F46E5] px-4 py-2 text-sm font-semibold text-white">{editing ? 'Save Changes' : 'Create Project'}</button></div>
            </form>
          </> : viewing && <><div className="flex items-center justify-between border-b border-slate-200 px-5 py-4"><h3 className="font-semibold text-slate-900">Project Details</h3><button onClick={() => setViewing(null)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100" aria-label="Close"><X size={18}/></button></div><div className="space-y-4 p-5"><div><span className={`text-xs px-2.5 py-1 rounded-full border ${statusStyles[viewing.status]}`}>{viewing.status}</span><h2 className="text-xl font-bold text-slate-900 mt-3">{viewing.name}</h2><p className="text-sm text-slate-600 mt-1">{viewing.description || 'No description provided.'}</p></div><div className="grid grid-cols-2 gap-3 text-sm"><div><p className="text-xs text-slate-400">Start Date</p><p className="font-medium">{viewing.startDate}</p></div><div><p className="text-xs text-slate-400">End Date</p><p className="font-medium">{viewing.endDate}</p></div><div><p className="text-xs text-slate-400">Project Manager</p><p className="font-medium">{employeeName(viewing.managerId,employees)}</p></div><div><p className="text-xs text-slate-400">Total Employees</p><p className="font-medium">{viewing.employeeIds.length}</p></div></div><div className="border-t border-slate-100 pt-3"><p className="text-sm font-semibold mb-3">Assigned Team</p><div className="space-y-2">{employees.filter(e => viewing.employeeIds.includes(e.id)).map(e => <div key={e.id} className="flex items-center justify-between rounded-lg bg-slate-50 p-3"><div><p className="text-sm font-medium">{e.fullName}</p><p className="text-xs text-slate-500">{e.employeeCode} · {e.department}</p></div><span className="text-xs text-slate-500">{e.designation}</span></div>)}</div></div>{isAdmin && <button onClick={() => { const project = viewing; setViewing(null); openEdit(project); }} className="w-full rounded-lg bg-[#4F46E5] px-4 py-2.5 text-sm font-semibold text-white">Edit Project & Team</button>}</div></>}
        </div>
      </div>}
    </AppShell>
  );
};
