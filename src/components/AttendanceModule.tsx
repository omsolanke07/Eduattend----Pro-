import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { AcademicClass, Subject } from '../types';
import { 
  ClipboardCheck, 
  Check, 
  X, 
  CalendarDays, 
  Users, 
  Loader2, 
  Save, 
  ShieldAlert,
  Sliders,
  CheckSquare,
  AlertCircle
} from 'lucide-react';

interface AttendanceModuleProps {
  showToast: (message: string, type: 'success' | 'error' | 'info') => void;
}

interface RosterStudent {
  profile_id: string;
  full_name: string;
  roll_number: string;
  department: string;
  academic_year: string;
  selectedStatus: 'present' | 'absent' | 'late' | 'excused';
  existingAttendanceId?: string; // If loading an existing record
}

export default function AttendanceModule({ showToast }: AttendanceModuleProps) {
  const { profile } = useAuth();
  const [classes, setClasses] = useState<AcademicClass[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);

  // Selector choices
  const [selectedClassId, setSelectedClassId] = useState('');
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  // Loaded roll sheet
  const [roster, setRoster] = useState<RosterStudent[]>([]);
  const [rosterLoading, setRosterLoading] = useState(false);
  const [allStudents, setAllStudents] = useState<any[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [isExistingRecordsMsg, setIsExistingRecordsMsg] = useState(false);

  // Initialize and load configurations
  useEffect(() => {
    const bootstrap = async () => {
      try {
        setLoading(true);
        
        // 1. Fetch available classes
        const { data: classData, error: classErr } = await supabase
          .from('classes')
          .select('*')
          .order('name');
        if (classErr) throw classErr;

        // 2. Fetch subjects
        const { data: subData, error: subErr } = await supabase
          .from('subjects')
          .select('*');
        if (subErr) throw subErr;
        setSubjects(subData || []);

        const hydrated: AcademicClass[] = (classData || []).map((cls) => ({
          ...cls,
          subject: (subData || []).find((s) => s.id === cls.subject_id) || null
        }));

        setClasses(hydrated);

        // Pre-select first class if available
        if (hydrated.length > 0) {
          setSelectedClassId(hydrated[0].id);
          setSelectedSubject(hydrated[0].subject || null);
        }
      } catch (err: any) {
        console.error('Bootstrap attendance error:', err);
        showToast(err.message || 'Could not load setup parameters.', 'error');
      } finally {
        setLoading(false);
      }
    };

    bootstrap();
  }, []);

  // Update subject automatically when active class transitions
  useEffect(() => {
    if (selectedClassId) {
      const activeCls = classes.find((c) => c.id === selectedClassId);
      if (activeCls) {
        setSelectedSubject(activeCls.subject || null);
      }
    } else {
      setSelectedSubject(null);
    }
  }, [selectedClassId, classes]);

  // Pull class list roster with student items and verify existing entries for selectedDate
  const loadAttendanceRoster = async () => {
    if (!selectedClassId) {
      showToast('Please select a valid classroom.', 'info');
      return;
    }

    try {
      setRosterLoading(true);
      setIsExistingRecordsMsg(false);

      // 1. Fetch ALL students
      const { data: profiles, error: profErr } = await supabase
        .from('profiles')
        .select('*')
        .eq('role', 'student');
      if (profErr) throw profErr;

      const { data: students, error: stuErr } = await supabase
        .from('students')
        .select('*');
      if (stuErr) throw stuErr;

      // Combine profiles and students
      const studentProfiles = (students || []).map((s) => {
        const p = (profiles || []).find((prof) => prof.auth_user_id === s.profile_id);
        return {
          ...s,
          full_name: p?.full_name || 'Anonymous Student',
          email: p?.email || ''
        };
      });

      // 2. Query any existing records in key date sheet to prevent duplicates
      const { data: existingRecords, error: attendErr } = await supabase
        .from('attendance')
        .select('*')
        .eq('class_id', selectedClassId)
        .eq('date', selectedDate);
      if (attendErr) throw attendErr;

      // 3. Setup sheet
      const studentRoster: RosterStudent[] = studentProfiles.map((stu) => {
        // Find if this student has an existing status logged on this specific date
        const match = (existingRecords || []).find((r) => r.student_id === stu.profile_id);
        
        return {
          profile_id: stu.profile_id,
          full_name: stu.full_name,
          roll_number: stu.roll_number,
          department: stu.department,
          academic_year: stu.academic_year,
          selectedStatus: match ? (match.status as any) : 'present', // Defaults present, or loads logged
          existingAttendanceId: match ? match.id : undefined
        };
      });

      if (existingRecords && existingRecords.length > 0) {
        setIsExistingRecordsMsg(true);
        showToast(`Loaded ${existingRecords.length} stored roll-call entries for this date. Modifying will update instead of duplicating.`, 'info');
      }

      setRoster(studentRoster);
    } catch (err: any) {
      console.error('Load roster error:', err);
      showToast(err.message || 'Failed loading student roster registers.', 'error');
    } finally {
      setRosterLoading(false);
    }
  };

  // Re-run whenever parameters change to make sure roll is accurate and up to date
  useEffect(() => {
    if (selectedClassId && selectedDate) {
      loadAttendanceRoster();
    }
  }, [selectedClassId, selectedDate]);

  // Bulk Actions
  const markBulkStatus = (status: 'present' | 'absent' | 'late' | 'excused') => {
    if (roster.length === 0) return;
    const modified = roster.map((s) => ({
      ...s,
      selectedStatus: status
    }));
    setRoster(modified);
    showToast(`All students marked as "${status}" of records.`, 'info');
  };

  // In-line change status
  const handleStatusChange = (studentId: string, status: 'present' | 'absent' | 'late' | 'excused') => {
    const updated = roster.map((item) => {
      if (item.profile_id === studentId) {
        return { ...item, selectedStatus: status };
      }
      return item;
    });
    setRoster(updated);
  };

  // Save current sheet to Supabase
  const handleSaveAttendance = async () => {
    if (roster.length === 0) {
      showToast('Roster register is empty.', 'error');
      return;
    }

    try {
      setIsSaving(true);
      const markedByUserId = profile?.id || null;

      // Group upsert operations to run correctly
      const recordsToUpsert = roster.map((item) => {
        const row: any = {
          student_id: item.profile_id,
          class_id: selectedClassId,
          date: selectedDate,
          status: item.selectedStatus,
          marked_by: markedByUserId
        };
        if (item.existingAttendanceId) {
          row.id = item.existingAttendanceId; // Upsert key
        }
        return row;
      });

      const { error } = await supabase
        .from('attendance')
        .upsert(recordsToUpsert);

      if (error) throw error;

      showToast(`Daily attendance records have been compiled and registered securely!`, 'success');
      loadAttendanceRoster(); // Reload to capture newly created IDs
    } catch (err: any) {
      console.error('Save attendance error:', err);
      showToast(err.message || 'Failure occurred while saving attendance parameters.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  // Tally Calculations
  const tally = {
    total: roster.length,
    present: roster.filter((r) => r.selectedStatus === 'present').length,
    absent: roster.filter((r) => r.selectedStatus === 'absent').length,
    late: roster.filter((r) => r.selectedStatus === 'late').length,
    excused: roster.filter((r) => r.selectedStatus === 'excused').length,
  };

  const presentPercentage = tally.total > 0 ? Math.round(((tally.present + tally.late + tally.excused) / tally.total) * 100) : 100;

  return (
    <div className="space-y-6">
      {/* Title block */}
      <div className="bg-white p-6 rounded-2xl border border-slate-105 shadow-sm">
        <h2 className="text-xl font-display font-bold text-slate-800 flex items-center gap-2">
          <ClipboardCheck className="w-5 h-5 text-indigo-505" />
          Mark Daily Roll-Call
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Perform attendance ledger checkmarks. Review instant percentage headers, bulk toggle records, and save directly to Supabase.
        </p>
      </div>

      {/* Selectors Panel */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 bg-white p-5 rounded-2xl border border-slate-100 shadow-xs">
        {/* Class Selection */}
        <div>
          <label className="block text-[10px] font-extrabold text-slate-450 uppercase tracking-widest mb-1">
            Choose Classroom
          </label>
          <select
            id="attendance-class-select"
            value={selectedClassId}
            onChange={(e) => setSelectedClassId(e.target.value)}
            className="w-full text-xs px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-slate-650 font-semibold"
          >
            {classes.length === 0 ? (
              <option value="">-- No Classes Created --</option>
            ) : (
              classes.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))
            )}
          </select>
        </div>

        {/* Date Selection */}
        <div>
          <label className="block text-[10px] font-extrabold text-slate-450 uppercase tracking-widest mb-1">
            Date Sheet
          </label>
          <input
            id="attendance-date-select"
            type="date"
            value={selectedDate}
            max={new Date().toISOString().split('T')[0]}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-full text-xs px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-slate-650 font-semibold font-mono"
          />
        </div>

        {/* Course Syllabus Display */}
        <div className="flex flex-col justify-end">
          <label className="block text-[10px] font-extrabold text-slate-450 uppercase tracking-widest mb-1">
            Linked Syllabus Item
          </label>
          <div className="h-10 bg-slate-50 border border-slate-150 rounded-xl px-3 flex items-center text-xs font-semibold text-slate-700">
            {selectedSubject ? `${selectedSubject.code} - ${selectedSubject.name}` : 'No Subject Map found'}
          </div>
        </div>
      </div>

      {isExistingRecordsMsg && (
        <div className="bg-indigo-50/70 border border-indigo-200 p-4 rounded-xl flex items-start gap-3 shadow-inner">
          <ShieldAlert className="w-5 h-5 text-indigo-650 shrink-0 mt-0.5" />
          <div className="text-xs text-indigo-900 leading-normal">
            <p className="font-bold">Prior Attendance Found</p>
            <p className="text-[11px] text-indigo-750 mt-0.5">
              Roll records are already committed on this deck. Modifying checked targets below and clicking "Register Roll Sheet" will update active registers. Duplicate records are locked automatically.
            </p>
          </div>
        </div>
      )}

      {/* Roster Area */}
      {selectedClassId ? (
        rosterLoading ? (
          <div className="bg-white border rounded-2xl p-16 text-center">
            <Loader2 className="w-8 h-8 animate-spin text-indigo-500 mx-auto mb-2" />
            <p className="text-xs text-slate-400 font-mono">Synchronizing students registers...</p>
          </div>
        ) : roster.length > 0 ? (
          <div className="space-y-4">
            {/* Action buttons and tally cards */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-900 text-white p-5 rounded-2xl shadow-lg shadow-slate-900/10">
              <div className="flex items-center gap-4.5">
                <div className="text-center sm:text-left">
                  <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Presence Tally</span>
                  <span className="text-2xl font-extrabold leading-none font-sans tracking-tight">
                    {presentPercentage}% Present
                  </span>
                </div>
                <div className="h-8 w-px bg-slate-800 hidden sm:block"></div>
                {/* Micro Tally Metrics */}
                <div className="hidden sm:flex items-center gap-3.5 text-[11px]">
                  <span className="text-emerald-400 font-bold">Present: {tally.present}</span>
                  <span className="text-rose-400 font-bold">Absent: {tally.absent}</span>
                  <span className="text-amber-400 font-bold">Late: {tally.late}</span>
                  <span className="text-purple-400 font-bold">Excused: {tally.excused}</span>
                </div>
              </div>

              {/* Bulk Actions Menu Container */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  id="btn-bulk-present"
                  onClick={() => markBulkStatus('present')}
                  className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-600 transition-colors rounded-lg text-[11px] font-bold tracking-tight inline-flex items-center gap-1 cursor-pointer"
                >
                  Bulk Present
                </button>
                <button
                  id="btn-bulk-absent"
                  onClick={() => markBulkStatus('absent')}
                  className="px-3 py-1.5 bg-rose-700 hover:bg-rose-600 transition-colors rounded-lg text-[11px] font-bold tracking-tight inline-flex items-center gap-1 cursor-pointer"
                >
                  Bulk Absent
                </button>
              </div>
            </div>

            {/* student matrix table */}
            <div className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider font-sans">
                      <th className="px-6 py-4">Roll Number</th>
                      <th className="px-6 py-4">Student Name</th>
                      <th className="px-6 py-4">Department / Cohort</th>
                      <th className="px-6 py-4">Toggle Roster Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {roster.map((item) => (
                      <tr key={item.profile_id} className="hover:bg-slate-50/40 transition-all">
                        <td className="px-6 py-4 font-mono font-bold text-indigo-600">
                          {item.roll_number}
                        </td>
                        <td className="px-6 py-4 font-bold text-slate-800">
                          {item.full_name}
                        </td>
                        <td className="px-6 py-4 text-slate-500 font-medium capitalize">
                          {item.department} • <span className="text-[10px] text-slate-400">{item.academic_year}</span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-1.5">
                            {/* Present button */}
                            <button
                              type="button"
                              onClick={() => handleStatusChange(item.profile_id, 'present')}
                              className={`px-3 py-1.5 rounded-lg font-bold text-[10px] uppercase tracking-wider transition-all cursor-pointer ${
                                item.selectedStatus === 'present'
                                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                  : 'bg-slate-100 text-slate-400 hover:bg-slate-200 border border-transparent'
                              }`}
                            >
                              Present
                            </button>
                            {/* Absent button */}
                            <button
                              type="button"
                              onClick={() => handleStatusChange(item.profile_id, 'absent')}
                              className={`px-3 py-1.5 rounded-lg font-bold text-[10px] uppercase tracking-wider transition-all cursor-pointer ${
                                item.selectedStatus === 'absent'
                                  ? 'bg-rose-100 text-rose-800 border border-rose-300'
                                  : 'bg-slate-100 text-slate-400 hover:bg-slate-200 border border-transparent'
                              }`}
                            >
                              Absent
                            </button>
                            {/* Late button */}
                            <button
                              type="button"
                              onClick={() => handleStatusChange(item.profile_id, 'late')}
                              className={`px-3 py-1.5 rounded-lg font-bold text-[10px] uppercase tracking-wider transition-all cursor-pointer ${
                                item.selectedStatus === 'late'
                                  ? 'bg-amber-100 text-amber-800 border border-amber-300'
                                  : 'bg-slate-100 text-slate-400 hover:bg-slate-200 border border-transparent'
                              }`}
                            >
                              Late
                            </button>
                            {/* Excused button */}
                            <button
                              type="button"
                              onClick={() => handleStatusChange(item.profile_id, 'excused')}
                              className={`px-3 py-1.5 rounded-lg font-bold text-[10px] uppercase tracking-wider transition-all cursor-pointer ${
                                item.selectedStatus === 'excused'
                                  ? 'bg-indigo-100 text-indigo-805 border border-indigo-300'
                                  : 'bg-slate-100 text-slate-400 hover:bg-slate-200 border border-transparent'
                              }`}
                            >
                              Excused
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Save Ledger Toolbar */}
            <div className="flex justify-end pt-2">
              <button
                id="btn-save-attendance"
                onClick={handleSaveAttendance}
                disabled={isSaving}
                className="inline-flex items-center gap-2 px-6 py-3 bg-slate-900 border border-slate-800 text-white font-bold rounded-xl text-xs hover:bg-slate-820 transition-all shadow-md hover:shadow-lg active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                    <span>Saving sheets to Cloud...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 text-white" />
                    <span>Register Roll Sheet</span>
                  </>
                )}
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-white border border-slate-100 rounded-2xl p-12 text-center shadow-xs">
            <Users className="w-10 h-10 text-slate-350 mx-auto stroke-[1.25] mb-2" />
            <h3 className="font-semibold text-slate-700 text-sm">No Enrolled Students Enlisted</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed mt-1">
              There are currently no registered students inside the database to construct a ledger sheet. Please register students inside the Student Directory first!
            </p>
          </div>
        )
      ) : (
        <div className="bg-white border rounded-2xl p-12 text-center">
          <CalendarDays className="w-10 h-10 text-slate-300 mx-auto mb-2" />
          <h3 className="font-semibold text-slate-705">Roster Renders Post selection</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed mt-1">
            Choose an active classroom above to fetch lists and mark attendance checkmark registers.
          </p>
        </div>
      )}
    </div>
  );
}
