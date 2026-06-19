import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Subject } from '../types';
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  X, 
  Loader2, 
  BookOpen, 
  Filter,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

interface SubjectModuleProps {
  showToast: (message: string, type: 'success' | 'error' | 'info') => void;
}

export default function SubjectModule({ showToast }: SubjectModuleProps) {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState('All');
  
  // Form modal overrides
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [department, setDepartment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load subjects
  const fetchSubjects = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('subjects')
        .select('*')
        .order('name', { ascending: true });

      if (error) throw error;
      setSubjects(data || []);
    } catch (err: any) {
      console.error('Fetch subjects error:', err);
      showToast(err.message || 'Error occurred while loading subjects.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubjects();
  }, []);

  // Filter & Search subjects
  const filteredSubjects = subjects.filter((subj) => {
    const matchesSearch = 
      subj.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      subj.code.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDept = selectedDept === 'All' || subj.department === selectedDept;
    return matchesSearch && matchesDept;
  });

  // Unique departments for filter
  const departments = ['All', ...Array.from(new Set(subjects.map((s) => s.department).filter(Boolean))) as string[]];

  // Open Create Modal
  const openCreateModal = () => {
    setEditingSubject(null);
    setCode('');
    setName('');
    setDepartment('');
    setIsModalOpen(true);
  };

  // Open Edit Modal
  const openEditModal = (subject: Subject) => {
    setEditingSubject(subject);
    setCode(subject.code);
    setName(subject.name);
    setDepartment(subject.department || '');
    setIsModalOpen(true);
  };

  // Handle Form Submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || !name.trim()) {
      showToast('Subject Code and Name are required fields.', 'error');
      return;
    }

    try {
      setIsSubmitting(true);
      if (editingSubject) {
        // Edit flow
        const { error } = await supabase
          .from('subjects')
          .update({
            code: code.trim().toUpperCase(),
            name: name.trim(),
            department: department.trim() || null
          })
          .eq('id', editingSubject.id);

        if (error) throw error;
        showToast(`Subject "${name}" has been updated successfully!`, 'success');
      } else {
        // Create flow
        const { error } = await supabase
          .from('subjects')
          .insert({
            code: code.trim().toUpperCase(),
            name: name.trim(),
            department: department.trim() || null
          });

        if (error) throw error;
        showToast(`Subject "${name}" has been created successfully!`, 'success');
      }

      setIsModalOpen(false);
      fetchSubjects();
    } catch (err: any) {
      console.error('Save subject error:', err);
      showToast(err.message || 'Failed to save subject. Make sure course code is unique.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Delete
  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Are you absolutely sure you want to delete the subject "${name}"? This action will cascades and may affect scheduled classes.`)) {
      return;
    }

    try {
      const { error } = await supabase
        .from('subjects')
        .delete()
        .eq('id', id);

      if (error) throw error;
      showToast(`Subject "${name}" has been deleted successfully!`, 'success');
      fetchSubjects();
    } catch (err: any) {
      console.error('Delete subject error:', err);
      showToast(err.message || 'Could not delete subject.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
        <div>
          <h2 className="text-xl font-display font-bold text-slate-800 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-500" />
            Subject Management
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Maintain high-quality academic subjects, configure codes, and assign disciplines.
          </p>
        </div>
        <button
          id="btn-create-subject"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 px-4.5 py-2.5 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-500 transition-all shadow-md shadow-indigo-600/10 hover:shadow-indigo-500/20 active:scale-95 cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          Add Subject
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center bg-white p-4.5 rounded-xl border border-slate-100 shadow-xs">
        <div className="sm:col-span-8 relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            id="subject-search-input"
            type="text"
            placeholder="Search by subject code or title..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-xs pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-400"
          />
        </div>
        <div className="sm:col-span-4 flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400 shrink-0" />
          <select
            id="subject-dept-filter"
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="w-full text-xs px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-slate-650 font-medium"
          >
            {departments.map((dept) => (
              <option key={dept} value={dept}>{dept || 'Unassigned Department'}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Table View */}
      <div className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider font-sans">
                <th className="px-6 py-4">Subject Code</th>
                <th className="px-6 py-4">Subject Title</th>
                <th className="px-6 py-4">Department / Discipline</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {loading ? (
                <tr>
                  <td colSpan={4} className="py-20 text-center">
                    <div className="flex flex-col items-center justify-center gap-3">
                      <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
                      <p className="text-xs text-slate-400">Retrieving course registers...</p>
                    </div>
                  </td>
                </tr>
              ) : filteredSubjects.length > 0 ? (
                filteredSubjects.map((subj) => (
                  <tr key={subj.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-6 py-4 font-mono font-bold text-indigo-600 text-sm tracking-wide">
                      {subj.code}
                    </td>
                    <td className="px-6 py-4 font-semibold text-slate-800">
                      {subj.name}
                    </td>
                    <td className="px-6 py-4 text-slate-500">
                      {subj.department || (
                        <span className="text-[10px] italic text-slate-350">General / Science</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-90 group-hover:opacity-100 transition-all">
                        <button
                          title="Edit Subject"
                          onClick={() => openEditModal(subj)}
                          className="p-1.5 text-slate-550 border border-slate-200 rounded-lg hover:text-indigo-600 hover:border-indigo-300 hover:bg-indigo-50/50 transition-all cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          title="Delete Subject"
                          onClick={() => handleDelete(subj.id, subj.name)}
                          className="p-1.5 text-slate-550 border border-slate-200 rounded-lg hover:text-rose-600 hover:border-rose-300 hover:bg-rose-50/50 transition-all cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="p-12 text-center text-slate-400">
                    <div className="max-w-md mx-auto space-y-3">
                      <BookOpen className="w-10 h-10 text-slate-300 mx-auto stroke-[1.25]" />
                      <h4 className="font-semibold text-slate-700">No Subjects Matches Search</h4>
                      <p className="text-[11px] text-slate-450 leading-relaxed">
                        We couldn't locate any subject catalog items meeting your criteria in the academic register. Try tweaking the search keywords or add a new course register above.
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Custom Modal Backdrop Overlay */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white rounded-2xl w-full max-w-md border border-slate-100 shadow-2xl relative overflow-hidden flex flex-col">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/40">
              <h3 className="font-display font-extrabold text-sm text-slate-800 tracking-tight">
                {editingSubject ? 'Edit Course Subject' : 'Add New Subject'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-650 transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-[10px] font-extrabold text-slate-450 uppercase tracking-widest mb-1">
                  Subject Code *
                </label>
                <input
                  id="modal-subject-code"
                  type="text"
                  required
                  placeholder="e.g. CS-301, MATH-102"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="w-full text-xs px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-400 font-mono font-bold"
                />
              </div>

              <div>
                <label className="block text-[10px] font-extrabold text-slate-450 uppercase tracking-widest mb-1">
                  Subject Name *
                </label>
                <input
                  id="modal-subject-name"
                  type="text"
                  required
                  placeholder="e.g. Artificial Intelligence, Linear Algebra"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full text-xs px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-400"
                />
              </div>

              <div>
                <label className="block text-[10px] font-extrabold text-slate-450 uppercase tracking-widest mb-1">
                  Department / Discipline
                </label>
                <input
                  id="modal-subject-dept"
                  type="text"
                  placeholder="e.g. Computer Science, Mechanical Eng"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full text-xs px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-400"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3.5 border-t border-slate-50 mt-6">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-500 border border-slate-200 rounded-xl bg-white hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4.5 py-2 text-xs font-bold text-white bg-indigo-650 rounded-xl hover:bg-indigo-600 transition-all flex items-center gap-1.5 shadow-md shadow-indigo-600/10 hover:shadow-indigo-650/20 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Saving Records...</span>
                    </>
                  ) : (
                    <span>{editingSubject ? 'Save Changes' : 'Create Subject'}</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
