import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { AcademicClass, Subject, UserProfile } from '../types';
import { 
  Plus, 
  School, 
  Edit2, 
  Trash2, 
  X, 
  Loader2, 
  Link2,
  Calendar,
  Layers
} from 'lucide-react';

interface ClassModuleProps {
  showToast: (message: string, type: 'success' | 'error' | 'info') => void;
}

export default function ClassModule({ showToast }: ClassModuleProps) {
  const [classes, setClasses] = useState<AcademicClass[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [teachers, setTeachers] = useState<{ profile_id: string; full_name: string }[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Modal controllers
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<AcademicClass | null>(null);
  
  // Form fields
  const [name, setName] = useState('');
  const [semester, setSemester] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [teacherId, setTeacherId] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch classes with related subject and teacher profile
  const fetchClassesAndRequirements = async () => {
    try {
      setLoading(true);
      
      // 1. Fetch available subjects for dropdown config
      const { data: subjectData, error: subErr } = await supabase
        .from('subjects')
        .select('*')
        .order('name');
      if (subErr) throw subErr;
      setSubjects(subjectData || []);

      // 2. Fetch available teachers for dropdown config
      const { data: teacherData, error: teachErr } = await supabase
        .from('profiles')
        .select('auth_user_id, full_name')
        .eq('role', 'teacher')
        .order('full_name');
      if (teachErr) throw teachErr;
      
      setTeachers(
        (teacherData || []).map((t) => ({
          profile_id: t.auth_user_id,
          full_name: t.full_name
        }))
      );

      // 3. Fetch academic classrooms
      const { data: classData, error: classErr } = await supabase
        .from('classes')
        .select('*')
        .order('name');
      if (classErr) throw classErr;

      // Construct high-fidelity joins client side safely
      const hydratedClasses: AcademicClass[] = (classData || []).map((cls) => {
        const correspondingSubject = (subjectData || []).find((s) => s.id === cls.subject_id);
        const correspondingTeacherProfile = (teacherData || []).find((t) => t.auth_user_id === cls.teacher_id);
        
        return {
          ...cls,
          subject: correspondingSubject || null,
          teacher_profile: correspondingTeacherProfile ? {
            id: correspondingTeacherProfile.auth_user_id,
            role: 'teacher',
            full_name: correspondingTeacherProfile.full_name,
            email: ''
          } : null
        };
      });

      setClasses(hydratedClasses);
    } catch (err: any) {
      console.error('Fetch classes error:', err);
      showToast(err.message || 'Unable to fetch classrooms directory.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClassesAndRequirements();
  }, []);

  const openCreateModal = () => {
    setEditingClass(null);
    setName('');
    setSemester('');
    setSubjectId(subjects[0]?.id || '');
    setTeacherId(teachers[0]?.profile_id || '');
    setIsModalOpen(true);
  };

  const openEditModal = (cls: AcademicClass) => {
    setEditingClass(cls);
    setName(cls.name);
    setSemester(cls.semester || '');
    setSubjectId(cls.subject_id || '');
    setTeacherId(cls.teacher_id || '');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('Class Name is a required parameter.', 'error');
      return;
    }

    try {
      setIsSubmitting(true);
      
      const payload = {
        name: name.trim(),
        semester: semester.trim() || null,
        subject_id: subjectId || null,
        teacher_id: teacherId || null
      };

      if (editingClass) {
        // Edit class row
        const { error } = await supabase
          .from('classes')
          .update(payload)
          .eq('id', editingClass.id);

        if (error) throw error;
        showToast(`Class "${name}" has been modified successfully.`, 'success');
      } else {
        // Create class row
        const { error } = await supabase
          .from('classes')
          .insert(payload);

        if (error) throw error;
        showToast(`Class "${name}" has been created successfully.`, 'success');
      }

      setIsModalOpen(false);
      fetchClassesAndRequirements();
    } catch (err: any) {
      console.error('Save classroom error:', err);
      showToast(err.message || 'Could not commit classroom record.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Are you absolutely sure you want to delete the class "${name}"? All linked attendance ledger logs will be deleted.`)) {
      return;
    }

    try {
      const { error } = await supabase
        .from('classes')
        .delete()
        .eq('id', id);

      if (error) throw error;
      showToast(`Class "${name}" has been deleted.`, 'success');
      fetchClassesAndRequirements();
    } catch (err: any) {
      console.error('Delete class error:', err);
      showToast(err.message || 'Could not delete classroom registry.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Widget */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
        <div>
          <h2 className="text-xl font-display font-bold text-slate-800 flex items-center gap-2">
            <School className="w-5 h-5 text-indigo-500" />
            Class Management
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Setup classrooms, select syllabi subjects, assign academic terms, and align instructor faculties.
          </p>
        </div>
        <button
          id="btn-create-class"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 px-4.5 py-2.5 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-500 transition-all shadow-md shadow-indigo-600/10 hover:shadow-indigo-500/20 active:scale-95 cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          Create Class
        </button>
      </div>

      {/* Roster Listing Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full py-20 text-center">
            <div className="flex flex-col items-center justify-center gap-3">
              <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
              <p className="text-xs text-slate-400 font-medium">Assembling lecture halls...</p>
            </div>
          </div>
        ) : classes.length > 0 ? (
          classes.map((cls) => (
            <div 
              key={cls.id}
              className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs relative overflow-hidden hover:shadow-md hover:border-slate-200 transition-all group flex flex-col justify-between min-h-[195px]"
            >
              {/* Top Details */}
              <div className="space-y-3.5">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-slate-50 border border-slate-200 text-[10px] font-mono font-bold text-slate-450 uppercase uppercase">
                      {cls.semester || 'Academic Term'}
                    </span>
                    <h3 className="font-display font-bold text-base text-slate-800 tracking-tight mt-1">
                      {cls.name}
                    </h3>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all">
                    <button
                      title="Edit Class details"
                      onClick={() => openEditModal(cls)}
                      className="p-1 px-1.5 text-slate-500 border border-slate-100 rounded-lg hover:text-indigo-600 hover:border-indigo-200 hover:bg-indigo-50 transition-colors cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      title="Decommission Class"
                      onClick={() => handleDelete(cls.id, cls.name)}
                      className="p-1 px-1.5 text-slate-500 border border-slate-100 rounded-lg hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Relational details badges */}
                <div className="space-y-2 bg-slate-50/50 p-3 rounded-xl border border-slate-100 text-xs">
                  {/* Subject */}
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="font-semibold text-[10px] text-slate-400 uppercase tracking-wider">Subject</span>
                    <span className="font-semibold text-slate-700 max-w-[124px] overflow-hidden text-ellipsis whitespace-nowrap">
                      {cls.subject ? `${cls.subject.code} - ${cls.subject.name}` : 'Unassigned'}
                    </span>
                  </div>
                  
                  {/* Instructor */}
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="font-semibold text-[10px] text-slate-400 uppercase tracking-wider">Teacher</span>
                    <span className="font-semibold text-slate-700 max-w-[124px] overflow-hidden text-ellipsis whitespace-nowrap">
                      {cls.teacher_profile?.full_name || 'No instructor assigned'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full bg-white border border-slate-100 p-12 text-center rounded-2xl shadow-xs">
            <div className="max-w-md mx-auto space-y-3.5">
              <School className="w-10 h-10 text-slate-300 mx-auto stroke-[1.25]" />
              <h3 className="font-semibold text-slate-700 text-sm">No Classrooms Available</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                Academic classroom folders have not been mapped in Supabase list views yet. Press 'Create Class' above to compile a course registry.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Class Form Modal Layout */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white rounded-2xl w-full max-w-md border border-slate-100 shadow-2xl relative overflow-hidden flex flex-col">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/40">
              <h3 className="font-display font-extrabold text-sm text-slate-800 tracking-tight">
                {editingClass ? 'Edit Roster Assignments' : 'Add New Classroom'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-650 transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form body */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-[10px] font-extrabold text-slate-450 uppercase tracking-widest mb-1">
                  Classroom Name / ID *
                </label>
                <input
                  id="modal-class-name"
                  type="text"
                  required
                  placeholder="e.g. CS Sophomore Section B, Batch 2026"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full text-xs px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-400 font-semibold"
                />
              </div>

              <div>
                <label className="block text-[10px] font-extrabold text-slate-450 uppercase tracking-widest mb-1">
                  Semester / Terms Configuration
                </label>
                <select
                  id="modal-class-semester"
                  required
                  value={semester}
                  onChange={(e) => setSemester(e.target.value)}
                  className="w-full text-xs px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-slate-650 font-medium"
                >
                  <option value="">-- Select Semester --</option>
                  <option value="Semester 1">Semester 1</option>
                  <option value="Semester 2">Semester 2</option>
                  <option value="Semester 3">Semester 3</option>
                  <option value="Semester 4">Semester 4</option>
                  <option value="Semester 5">Semester 5</option>
                  <option value="Semester 6">Semester 6</option>
                  <option value="Semester 7">Semester 7</option>
                  <option value="Semester 8">Semester 8</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-extrabold text-slate-450 uppercase tracking-widest mb-1">
                  Assign Course Syllabus Subject
                </label>
                {subjects.length > 0 ? (
                  <select
                    id="modal-class-subject"
                    required
                    value={subjectId}
                    onChange={(e) => setSubjectId(e.target.value)}
                    className="w-full text-xs px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-slate-600 font-semibold"
                  >
                    <option value="">-- Choose Syllabus Item --</option>
                    {subjects.map((s) => (
                      <option key={s.id} value={s.id}>{s.code} - {s.name}</option>
                    ))}
                  </select>
                ) : (
                  <div className="p-3 text-[10px] bg-amber-50 text-amber-650 border border-amber-200 rounded-xl leading-normal">
                    No active course syllabus exists. Please construct a subject item first inside the Course Subject menu tab!
                  </div>
                )}
              </div>

              <div>
                <label className="block text-[10px] font-extrabold text-slate-450 uppercase tracking-widest mb-1">
                  Lead Academic Instructor
                </label>
                {teachers.length > 0 ? (
                  <select
                    id="modal-class-teacher"
                    required
                    value={teacherId}
                    onChange={(e) => setTeacherId(e.target.value)}
                    className="w-full text-xs px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-slate-600 font-semibold"
                  >
                    <option value="">-- Choose Faculty Head --</option>
                    {teachers.map((t) => (
                      <option key={t.profile_id} value={t.profile_id}>{t.full_name}</option>
                    ))}
                  </select>
                ) : (
                  <div className="p-3 text-[10px] bg-slate-100 text-slate-500 rounded-xl">
                    Loading instructors register...
                  </div>
                )}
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
                  disabled={isSubmitting || subjects.length === 0}
                  className="px-4.5 py-2 text-xs font-bold text-white bg-indigo-650 rounded-xl hover:bg-indigo-600 transition-all flex items-center gap-1.5 shadow-md shadow-indigo-600/10 hover:shadow-indigo-650/20 disabled:opacity-55 disabled:cursor-not-allowed cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Saving assignments...</span>
                    </>
                  ) : (
                    <span>{editingClass ? 'SaveChanges' : 'Assign Classroom'}</span>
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
