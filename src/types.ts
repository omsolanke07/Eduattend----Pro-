export type UserRole = 'student' | 'teacher';

export interface UserProfile {
  id: string;
  role: UserRole;
  full_name: string;
  email: string;
  created_at?: string;
  student?: StudentProfile | null;
  teacher?: TeacherProfile | null;
}

export interface StudentProfile {
  id: string;
  profile_id: string;
  roll_number: string;
  department: string;
  academic_year: string;
}

export interface TeacherProfile {
  id: string;
  profile_id: string;
  employee_id: string;
  department: string;
}

export interface Subject {
  id: string;
  code: string;
  name: string;
  department: string | null;
  created_at?: string;
}

export interface AcademicClass {
  id: string;
  teacher_id: string | null;
  subject_id: string | null;
  name: string;
  semester: string | null;
  created_at?: string;
  // relations loaded dynamically
  subject?: Subject | null;
  teacher_profile?: UserProfile | null;
}

export interface AttendanceRecord {
  id: string;
  student_id: string;
  class_id: string;
  date: string;
  status: 'present' | 'absent' | 'late' | 'excused';
  marked_by: string | null;
  created_at?: string;
}

export interface StudentAttendanceStats {
  student_profile_id: string;
  student_name: string;
  roll_number: string;
  department: string;
  academic_year: string;
  total_sessions: number;
  present_sessions: number;
  absent_sessions: number;
  late_sessions: number;
  excused_sessions: number;
  attendance_percentage: number;
}

export interface ClassAttendanceStats {
  class_id: string;
  class_name: string;
  subject_name: string;
  subject_code: string;
  teacher_name: string | null;
  total_marked: number;
  total_present: number;
  total_absent: number;
  class_attendance_percentage: number;
}

