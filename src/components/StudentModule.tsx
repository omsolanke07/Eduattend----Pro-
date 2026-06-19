import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { UserProfile, StudentProfile } from '../types';
import { 
  Users, 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  X, 
  Loader2, 
  Filter,
  GraduationCap,
  Mail,
  FileSignature
} from 'lucide-react';

interface StudentModuleProps {
  showToast: (message: string, type: 'success' | 'error' | 'info') => void;
}

interface HydratedStudent {
  profile_id: string;
  full_name: string;
  email: string;
  roll_number: string;
  department: string;
  academic_year: string;
  created_at?: string;
}

export default function StudentModule({ showToast }: StudentModuleProps) {
  const [students, setStudents] = useState<HydratedStudent[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState('All');
  const [selectedYear, setSelectedYear] = useState('All');

  // Modal stats
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<HydratedStudent | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form Fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [rollNumber, setRollNumber] = useState('');
  const [department, setDepartment] = useState('');
  const [academicYear, setAcademicYear] = useState('First Year');

  // Fetch student directory from Supabase (by joining profiles and students)
  const fetchStudents = async () => {
    try {
      setLoading(true);
      
      // Fetch both profiles of role student and students list
      const { data: profilesData, error: profErr } = await supabase
        .from('profiles')
        .select('*')
        .eq('role', 'student');

      if (profErr) throw profErr;

      const { data: studentsData, error: stuErr } = await supabase
        .from('students')
        .select('*');

      if (stuErr) throw stuErr;

      // Hydrate client-side
      const hydrated: HydratedStudent[] = (studentsData || []).map((s) => {
        const p = (profilesData || []).find((prof) => prof.auth_user_id === s.profile_id);
        return {
          profile_id: s.profile_id,
          full_name: p?.full_name || 'Anonymous Student',
          email: p?.email || '',
          roll_number: s.roll_number,
          department: s.department,
          academic_year: s.academic_year,
          created_at: p?.created_at
        };
      }).sort((a, b) => a.full_name.localeCompare(b.full_name));

      setStudents(hydrated);
    } catch (err: any) {
      console.error('Fetch students error:', err);
      showToast(err.message || 'Error compiling student directory lists.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  // Filter & Search
  const filteredStudents = students.filter((stu) => {
    const matchesSearch = 
      stu.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      stu.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      stu.roll_number.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesDept = selectedDept === 'All' || stu.department === selectedDept;
    const matchesYear = selectedYear === 'All' || stu.academic_year === selectedYear;

    return matchesSearch && matchesDept && matchesYear;
  });

  // Unique filters
  const departments = ['All', ...Array.from(new Set(students.map((s) => s.department).filter(Boolean)))];
  const academicYears = ['All', 'First Year', 'Second Year', 'Third Year', 'Fourth Year'];

  const openCreateModal = () => {
    setEditingStudent(null);
    setFullName('');
    setEmail('');
    setRollNumber('');
    setDepartment('');
    setAcademicYear('First Year');
    setIsModalOpen(true);
  };

  const openEditModal = (stu: HydratedStudent) => {
    setEditingStudent(stu);
    setFullName(stu.full_name);
    setEmail(stu.email);
    setRollNumber(stu.roll_number);
    setDepartment(stu.department);
    setAcademicYear(stu.academic_year);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !rollNumber.trim() || !department.trim()) {
      showToast('All fields marked * are required.', 'error');
      return;
    }

    try {
      setIsSubmitting(true);

      if (editingStudent) {
        // Edit flow
        // 1. Update Profile name & email
        const { error: profErr } = await supabase
          .from('profiles')
          .update({
            full_name: fullName.trim(),
            email: email.trim()
          })
          .eq('auth_user_id', editingStudent.profile_id);

        if (profErr) throw profErr;

        // 2. Update Student fields
        const { error: stuErr } = await supabase
          .from('students')
          .update({
            roll_number: rollNumber.trim().toUpperCase(),
            department: department.trim(),
            academic_year: academicYear
          })
          .eq('profile_id', editingStudent.profile_id);

        if (stuErr) throw stuErr;

        showToast(`Student "${fullName}" updated successfully!`, 'success');
        setIsModalOpen(false);
        fetchStudents();
      } else {
        // Create flow
        // To bypass the auth.users constraints safely if it is active, we can explain or let it try.
        // Let's generate a secure uuid for the profile registry.
        const newUuid = crypto.randomUUID();

        // 1. Create Profile
        const { error: profErr } = await supabase
          .from('profiles')
          .insert({
            id: newUuid,
            auth_user_id: newUuid, // If foreign key is active, this may error — which we catch and handle!
            full_name: fullName.trim(),
            email: email.trim().toLowerCase(),
            role: 'student'
          });

        if (profErr) {
          if (profErr.message.includes('foreign key constraint') || profErr.code === '23503') {
            throw new Error('Supabase Auth requires students to sign up themselves first. Please ask the student to sign up using the signup form, which will auto-create their directory profiles!');
          }
          throw profErr;
        }

        // 2. Create Student
        const { error: stuErr } = await supabase
          .from('students')
          .insert({
            profile_id: newUuid,
            roll_number: rollNumber.trim().toUpperCase(),
            department: department.trim(),
            academic_year: academicYear
          });

        if (stuErr) throw stuErr;

        showToast(`Student "${fullName}" has been logged in the catalog successfully!`, 'success');
        setIsModalOpen(false);
        fetchStudents();
      }
    } catch (err: any) {
      console.error('Save student error:', err);
      showToast(err.message || 'Unable to register student catalog record.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (profileId: string, name: string) => {
    if (!window.confirm(`Are you sure you want to remove student "${name}"? This will delete their profile and roll metrics.`)) {
      return;
    }

    try {
      const { error } = await supabase
        .from('profiles')
        .delete()
        .eq('auth_user_id', profileId);

      if (error) throw error;
      showToast(`Student "${name}" has been removed.`, 'success');
      fetchStudents();
    } catch (err: any) {
      console.error('Delete student error:', err);
      showToast(err.message || 'Unable to delete student profile.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Widget */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
        <div>
          <h2 className="text-xl font-display font-bold text-slate-800 flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-500" />
            Student Directory
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Maintain high-precision academic profiles, query register lists, filter disciplines, and audit cards.
          </p>
        </div>
        <button
          id="btn-create-student"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 px-4.5 py-2.5 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-500 transition-all shadow-md shadow-indigo-600/10 hover:shadow-indigo-500/20 active:scale-95 cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          Add Student
        </button>
      </div>

      {/* Roster Search Filters */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center bg-white p-4.5 rounded-xl border border-slate-100 shadow-xs">
        <div className="md:col-span-6 relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            id="student-search-input"
            type="text"
            placeholder="Search by full name, email, or Roll Number..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-xs pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-400"
          />
        </div>
        
        <div className="md:col-span-3 flex items-center gap-2">
          <Filter className="w-3.5 h-3.5 text-slate-450 shrink-0" />
          <select
            id="student-dept-filter"
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="w-full text-xs px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-slate-650 font-medium"
          >
            <option value="All">All Departments</option>
            {departments.filter(d => d !== 'All').map((dept) => (
              <option key={dept} value={dept}>{dept}</option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3 flex items-center gap-2">
          <GraduationCap className="w-4 h-4 text-slate-450 shrink-0" />
          <select
            id="student-year-filter"
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            className="w-full text-xs px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-slate-650 font-medium"
          >
            {academicYears.map((yr) => (
              <option key={yr} value={yr}>{yr === 'All' ? 'All Years' : yr}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Directory Table Roster */}
      <div className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider font-sans">
                <th className="px-6 py-4">Roll Number</th>
                <th className="px-6 py-4">Full Name</th>
                <th className="px-6 py-4">Email Address</th>
                <th className="px-6 py-4">Department</th>
                <th className="px-6 py-4">Academic Term</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-20 text-center">
                    <div className="flex flex-col items-center justify-center gap-3">
                      <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
                      <p className="text-xs text-slate-400">Loading student profiles...</p>
                    </div>
                  </td>
                </tr>
              ) : filteredStudents.length > 0 ? (
                filteredStudents.map((stu) => (
                  <tr key={stu.profile_id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-6 py-4 font-mono font-bold text-indigo-650 text-xs tracking-wider">
                      {stu.roll_number}
                    </td>
                    <td className="px-6 py-4 font-semibold text-slate-800">
                      {stu.full_name}
                    </td>
                    <td className="px-6 py-4 text-slate-500 select-all">
                      {stu.email || (
                        <span className="text-[10px] italic text-slate-350">No Email Provided</span>
                      )}
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-600">
                      {stu.department}
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-slate-50 border border-slate-200 text-[10px] font-mono text-slate-500 capitalize">
                        {stu.academic_year}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-90 group-hover:opacity-100 transition-all">
                        <button
                          title="Edit Student"
                          onClick={() => openEditModal(stu)}
                          className="p-1.5 text-slate-550 border border-slate-200 rounded-lg hover:text-indigo-600 hover:border-indigo-300 hover:bg-indigo-50/50 transition-all cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          title="Remove Student"
                          onClick={() => handleDelete(stu.profile_id, stu.full_name)}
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
                  <td colSpan={6} className="p-12 text-center text-slate-400">
                    <div className="max-w-md mx-auto space-y-3">
                      <Users className="w-10 h-10 text-slate-300 mx-auto stroke-[1.25]" />
                      <h4 className="font-semibold text-slate-700">No Student Catalog Matches</h4>
                      <p className="text-[11px] text-slate-450 leading-relaxed">
                        We could not find any active student portfolio entries in this department or year group. Try adjusting filters or register a new class participant above.
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Custom Modal Backup Dialog */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white rounded-2xl w-full max-w-md border border-slate-100 shadow-2xl relative overflow-hidden flex flex-col">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/40">
              <h3 className="font-display font-extrabold text-sm text-slate-800 tracking-tight">
                {editingStudent ? 'Edit Student Portfolio' : 'Add Student Roster'}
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
                  Full Name *
                </label>
                <input
                  id="modal-student-name"
                  type="text"
                  required
                  placeholder="e.g. Liam Johnson"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full text-xs px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-400 font-semibold"
                />
              </div>

              <div>
                <label className="block text-[10px] font-extrabold text-slate-450 uppercase tracking-widest mb-1">
                  Institutional Email *
                </label>
                <input
                  id="modal-student-email"
                  type="email"
                  required
                  disabled={!!editingStudent}
                  placeholder="e.g. liam@eduattend.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full text-xs px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-400 disabled:opacity-55 disabled:bg-slate-100"
                />
              </div>

              <div>
                <label className="block text-[10px] font-extrabold text-slate-450 uppercase tracking-widest mb-1">
                  Roll Number *
                </label>
                <input
                  id="modal-student-roll"
                  type="text"
                  required
                  placeholder="e.g. CS-2026-042"
                  value={rollNumber}
                  onChange={(e) => setRollNumber(e.target.value)}
                  className="w-full text-xs px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-400 font-mono font-bold"
                />
              </div>

              <div>
                <label className="block text-[10px] font-extrabold text-slate-450 uppercase tracking-widest mb-1">
                  Department *
                </label>
                <input
                  id="modal-student-dept"
                  type="text"
                  required
                  placeholder="e.g. Computer Science, Mechanical Eng"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full text-xs px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-400"
                />
              </div>

              <div>
                <label className="block text-[10px] font-extrabold text-slate-450 uppercase tracking-widest mb-1">
                  Academic Year
                </label>
                <select
                  id="modal-student-year"
                  value={academicYear}
                  onChange={(e) => setAcademicYear(e.target.value)}
                  className="w-full text-xs px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-slate-650 font-medium"
                >
                  <option value="First Year">First Year (Freshman)</option>
                  <option value="Second Year">Second Year (Sophomore)</option>
                  <option value="Third Year">Third Year (Junior)</option>
                  <option value="Fourth Year">Fourth Year (Senior)</option>
                </select>
              </div>

              {!editingStudent && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-[10.5px] text-amber-800 leading-relaxed font-sans shadow-inner">
                  <strong>Database Tip: </strong> EduAttend uses enterprise database constraints. Adding students directly as an instructor will catalog them locally for roster mapping. They can sign up using this email at any time to link credentials.
                </div>
              )}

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
                      <span>Saving Student...</span>
                    </>
                  ) : (
                    <span>{editingStudent ? 'Save Portfolio' : 'Add Register'}</span>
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
