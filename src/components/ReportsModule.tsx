import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { StudentAttendanceStats, ClassAttendanceStats } from '../types';
import { 
  BarChart3, 
  Users, 
  School, 
  AlertTriangle, 
  Loader2, 
  Search, 
  Filter, 
  Download,
  AlertCircle,
  TrendingDown,
  Mail
} from 'lucide-react';

interface ReportsModuleProps {
  showToast: (message: string, type: 'success' | 'error' | 'info') => void;
}

export default function ReportsModule({ showToast }: ReportsModuleProps) {
  const [activeSubTab, setActiveSubTab] = useState<'student-wise' | 'class-wise' | 'low-alerts'>('student-wise');
  const [studentStats, setStudentStats] = useState<StudentAttendanceStats[]>([]);
  const [classStats, setClassStats] = useState<ClassAttendanceStats[]>([]);
  const [loading, setLoading] = useState(true);

  // Search/Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState('All');

  const fetchReportsData = async () => {
    try {
      setLoading(true);
      
      // Query student views dynamically
      const { data: stuData, error: stuErr } = await supabase
        .from('student_attendance_stats')
        .select('*');
      
      if (stuErr) {
        console.warn('student_attendance_stats query had fallback issue:', stuErr);
        // Fallback: If view is not fully bound or empty, try manual calculation or keep empty gracefully
      } else {
        setStudentStats(stuData || []);
      }

      // Query class views dynamically
      const { data: clsData, error: clsErr } = await supabase
        .from('class_attendance_stats')
        .select('*');

      if (clsErr) {
        console.warn('class_attendance_stats query issue:', clsErr);
      } else {
        setClassStats(clsData || []);
      }

    } catch (err: any) {
      console.error('Fetch reports error:', err);
      showToast('Could not fetch real-time attendance indices.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportsData();
  }, [activeSubTab]);

  // Filters for Student Roster
  const filteredStudents = studentStats.filter((stu) => {
    const matchesSearch = 
      stu.student_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      stu.roll_number.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDept = selectedDept === 'All' || stu.department === selectedDept;
    return matchesSearch && matchesDept;
  });

  // Low attendance filter (< 75%)
  const lowAttendanceStudents = studentStats.filter((stu) => stu.attendance_percentage < 75);

  const departments = ['All', ...Array.from(new Set(studentStats.map((s) => s.department).filter(Boolean)))];

  return (
    <div className="space-y-6">
      {/* Header Info */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-display font-bold text-slate-800 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-indigo-500" />
            Performance & Attendance Audits
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Analyze compiled indices generated in real-time from active daily class logs. Set alert triggers for offline coaching.
          </p>
        </div>
        <button
          onClick={fetchReportsData}
          className="px-4.5 py-2 text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-all inline-flex items-center gap-1.5 cursor-pointer"
        >
          Recalc Indices
        </button>
      </div>

      {/* Audit Navigation Tabs */}
      <div className="flex border-b border-slate-100 gap-1 overflow-x-auto min-h-[44px]">
        <button
          onClick={() => setActiveSubTab('student-wise')}
          className={`px-5 py-3 text-xs font-semibold select-none border-b-2 transition-all cursor-pointer whitespace-nowrap inline-flex items-center gap-2 ${
            activeSubTab === 'student-wise'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-450 hover:text-slate-700'
          }`}
        >
          <Users className="w-4 h-4" />
          Student-wise Ledger
        </button>
        <button
          onClick={() => setActiveSubTab('class-wise')}
          className={`px-5 py-3 text-xs font-semibold select-none border-b-2 transition-all cursor-pointer whitespace-nowrap inline-flex items-center gap-2 ${
            activeSubTab === 'class-wise'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-455 hover:text-slate-700'
          }`}
        >
          <School className="w-4 h-4" />
          Class & Subject Stats
        </button>
        <button
          onClick={() => setActiveSubTab('low-alerts')}
          className={`px-5 py-3 text-xs font-semibold select-none border-b-2 transition-all cursor-pointer whitespace-nowrap inline-flex items-center gap-2 relative ${
            activeSubTab === 'low-alerts'
              ? 'border-indigo-600 text-rose-600'
              : 'border-transparent text-slate-455 hover:text-rose-600'
          }`}
        >
          <AlertTriangle className="w-4 h-4 text-amber-500" />
          Low Attendance Alerts
          {lowAttendanceStudents.length > 0 && (
            <span className="inline-flex items-center justify-center bg-rose-500 text-white rounded-full text-[9px] w-4.5 h-4.5 font-bold animate-pulse">
              {lowAttendanceStudents.length}
            </span>
          )}
        </button>
      </div>

      {loading ? (
        <div className="bg-white border rounded-2xl p-20 text-center">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-500 mx-auto mb-2" />
          <p className="text-xs text-slate-400 font-mono">Running database aggregations...</p>
        </div>
      ) : (
        <div className="space-y-4">
          
          {/* Sub-view: Student-wise Attendance list */}
          {activeSubTab === 'student-wise' && (
            <div className="space-y-4">
              {/* Filter controls */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 bg-white p-4.5 rounded-xl border border-slate-100 shadow-xs">
                <div className="sm:col-span-3 relative">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search by student name or Roll Number..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full text-xs pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-400"
                  />
                </div>
                <div>
                  <select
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
              </div>

              {/* Data Table */}
              <div className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-100 text-[10px] font-bold text-slate-455 uppercase tracking-wider font-sans">
                        <th className="px-6 py-4">Student</th>
                        <th className="px-6 py-4">Roll Number</th>
                        <th className="px-6 py-4">Department / Year</th>
                        <th className="px-6 py-4 text-center">Sessions Logged</th>
                        <th className="px-6 py-4 text-center">Breakdown (P/A/L/E)</th>
                        <th className="px-6 py-4 text-right">Cumulative %</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      {filteredStudents.length > 0 ? (
                        filteredStudents.map((stu) => (
                          <tr key={stu.student_profile_id} className="hover:bg-slate-50/50 transition-colors">
                            <td className="px-6 py-4 font-bold text-slate-800">
                              {stu.student_name}
                            </td>
                            <td className="px-6 py-4 font-mono text-indigo-650 font-bold">
                              {stu.roll_number}
                            </td>
                            <td className="px-6 py-4 text-slate-500 font-medium">
                              {stu.department} • <span className="text-[10px] text-slate-400 font-mono">{stu.academic_year}</span>
                            </td>
                            <td className="px-6 py-4 text-center font-bold text-slate-600">
                              {stu.total_sessions}
                            </td>
                            <td className="px-6 py-4 text-center text-slate-400">
                              <span className="text-emerald-600 font-bold">{stu.present_sessions || 0}P</span> /{' '}
                              <span className="text-rose-600 font-bold">{stu.absent_sessions || 0}A</span> /{' '}
                              <span className="text-amber-500 font-bold">{stu.late_sessions || 0}L</span> /{' '}
                              <span className="text-indigo-600 font-bold">{stu.excused_sessions || 0}E</span>
                            </td>
                            <td className="px-6 py-4 text-right font-display font-extrabold text-sm">
                              <span className={stu.attendance_percentage < 75 ? 'text-rose-650' : 'text-slate-800'}>
                                {stu.attendance_percentage}%
                              </span>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={6} className="p-12 text-center text-slate-400">
                            No student cumulative metrics have compiled yet. Update a roll record inside the Attendance tab to launch stats.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Sub-view: Class-wise Attendance list */}
          {activeSubTab === 'class-wise' && (
            <div className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100 text-[10px] font-bold text-slate-455 uppercase tracking-wider font-sans">
                      <th className="px-6 py-4">Class Division</th>
                      <th className="px-6 py-4">Syllabus Subject</th>
                      <th className="px-6 py-4">Lead Teacher</th>
                      <th className="px-6 py-4 text-center">Roll Calls Marked</th>
                      <th className="px-6 py-4 text-center">Summary (Pres / Abs)</th>
                      <th className="px-6 py-4 text-right">Class-Wide %</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {classStats.length > 0 ? (
                      classStats.map((cls) => (
                        <tr key={cls.class_id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="px-6 py-4 font-bold text-slate-800">
                            {cls.class_name}
                          </td>
                          <td className="px-6 py-4">
                            <span className="font-mono text-indigo-600 font-semibold text-[11px] block">{cls.subject_code}</span>
                            <span className="font-semibold text-slate-550 text-[10.5px]">{cls.subject_name}</span>
                          </td>
                          <td className="px-6 py-4 text-slate-500 font-semibold">
                            {cls.teacher_name || 'Unassigned'}
                          </td>
                          <td className="px-6 py-4 text-center font-bold text-slate-600">
                            {cls.total_marked || 0}
                          </td>
                          <td className="px-6 py-4 text-center">
                            <span className="text-emerald-600 font-bold">{cls.total_present || 0} Present</span> •{' '}
                            <span className="text-rose-600 font-bold">{cls.total_absent || 0} Absent</span>
                          </td>
                          <td className="px-6 py-4 text-right font-display font-extrabold text-sm text-slate-800">
                            {cls.class_attendance_percentage}%
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={6} className="p-12 text-center text-slate-400">
                          No classroom metric records compiled yet. Roll-calls conducted in the Attendance register will generate stats.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Sub-view: Low Attendance Alerts */}
          {activeSubTab === 'low-alerts' && (
            <div className="space-y-4">
              {/* Alert introduction */}
              <div className="bg-amber-50 border border-amber-200/70 rounded-2xl p-5 flex items-start gap-3.5 shadow-inner">
                <AlertTriangle className="w-5.5 h-5.5 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-display font-extrabold text-sm text-amber-900">Low Attendance Monitoring (<span className="font-mono">75% Ref</span>)</h4>
                  <p className="text-xs text-amber-700 leading-normal mt-0.5 max-w-3xl">
                    EduAttend Pro proactively flags all students whose cumulative attendance ratio is below the institutional threshold of <strong>75%</strong>. Alert rosters must be audited.
                  </p>
                </div>
              </div>

              {/* alerts grid */}
              {lowAttendanceStudents.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {lowAttendanceStudents.map((stu) => (
                    <div 
                      key={stu.student_profile_id}
                      className="bg-white border-l-4 border-rose-500 border-y border-r border-slate-100 rounded-r-2xl p-5 shadow-xs flex flex-col justify-between hover:shadow-md transition-all gap-4"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <span className="inline-flex items-center px-2 py-0.5 bg-rose-50 border border-rose-200 rounded-full text-[9px] font-mono font-bold text-rose-700 uppercase tracking-wider">
                            Risk Alert: {stu.attendance_percentage}%
                          </span>
                          <h4 className="font-display font-bold text-base text-slate-800 tracking-tight mt-1.5">{stu.student_name}</h4>
                          <p className="text-[10.5px] text-slate-400 mt-0.5 font-sans font-medium capitalize">
                            Roll No: <span className="font-mono font-bold">{stu.roll_number}</span> • {stu.department}
                          </p>
                        </div>
                        <TrendingDown className="w-5 h-5 text-rose-500" />
                      </div>

                      {/* session breakdown details */}
                      <div className="grid grid-cols-4 gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-center text-xs font-semibold">
                        <div>
                          <span className="block text-[8px] text-slate-400 uppercase tracking-widest font-bold">Total</span>
                          <span className="text-slate-700">{stu.total_sessions || 0}</span>
                        </div>
                        <div>
                          <span className="block text-[8px] text-slate-400 uppercase tracking-widest font-bold">Present</span>
                          <span className="text-emerald-500">{stu.present_sessions || 0}</span>
                        </div>
                        <div>
                          <span className="block text-[8px] text-slate-400 uppercase tracking-widest font-bold">Absent</span>
                          <span className="text-rose-500">{stu.absent_sessions || 0}</span>
                        </div>
                        <div>
                          <span className="block text-[8px] text-slate-400 uppercase tracking-widest font-bold">Late</span>
                          <span className="text-amber-500">{stu.late_sessions || 0}</span>
                        </div>
                      </div>

                      {/* Action buttons */}
                      <div className="flex items-center justify-end pt-1">
                        <button
                          onClick={() => {
                            showToast(`Simulating academic warning dispatch for ${stu.student_name}...`, 'info');
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-indigo-600 bg-indigo-50 border border-indigo-150 rounded-lg hover:bg-indigo-100 transition-colors font-bold cursor-pointer"
                        >
                          <Mail className="w-3.5 h-3.5" />
                          Issue Alert Notice
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-white border rounded-2xl p-16 text-center text-slate-400">
                  <TrendingDown className="w-8 h-8 text-emerald-500 mx-auto stroke-[1.5] mb-2" />
                  <h4 className="font-semibold text-slate-700">Perfect Standing roster Completed</h4>
                  <p className="text-xs text-slate-400 leading-normal max-w-sm mx-auto mt-0.5">
                    Astonishing results! All student profiles inside EduAttend meet or exceed the mandatory 75% attendance threshold.
                  </p>
                </div>
              )}
            </div>
          )}

        </div>
      )}
    </div>
  );
}
