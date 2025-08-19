// API service layer for communicating with the backend
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
const DEBUG_API = typeof process !== 'undefined' && process.env.NEXT_PUBLIC_API_DEBUG === '1';

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  errors?: any[];
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'teacher' | 'parent' | 'student';
  phone?: string;
  address?: string;
  profile_image?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Student {
  id: number;
  userId: number;
  studentId: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: 'male' | 'female' | 'other';
  address: string;
  phone: string;
  email: string;
  parentId?: number;
  classId?: number;
  enrollmentDate: string;
  status: 'active' | 'inactive' | 'graduated';
  createdAt?: string;
  updatedAt?: string;
}

export interface Teacher {
  id: number;
  userId: number;
  employeeId: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: 'male' | 'female' | 'other';
  address: string;
  phone: string;
  email: string;
  qualification: string;
  specialization: string;
  hireDate: string;
  status: 'active' | 'inactive';
  createdAt?: string;
  updatedAt?: string;
}

export interface Class {
  id: number;
  name: string;
  description?: string;
  teacherId?: number;
  capacity: number;
  academicYear: string;
  status: 'active' | 'inactive';
  createdAt?: string;
  updatedAt?: string;
}

export interface Attendance {
  id: number;
  studentId: number;
  classId: number;
  date: string;
  status: 'present' | 'absent' | 'late' | 'excused';
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Grade {
  id: number;
  studentId: number;
  classId: number;
  assignmentId?: number;
  grade: number;
  maxGrade: number;
  type: 'assignment' | 'exam' | 'quiz' | 'project';
  date: string;
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Assignment {
  id: number;
  title: string;
  description: string;
  class_id: number;
  due_date: string;
  max_score: number;
  type: 'assignment' | 'exam' | 'quiz' | 'project';
  status: 'active' | 'inactive';
  created_at?: string;
  updated_at?: string;
}

export interface Resource {
  id: number;
  title: string;
  description: string;
  type: 'document' | 'video' | 'link' | 'other';
  url: string;
  classId?: number;
  uploadedBy: number;
  status: 'active' | 'inactive';
  createdAt?: string;
  updatedAt?: string;
}

export interface Announcement {
  id: number;
  title: string;
  content: string;
  type: 'general' | 'class' | 'academic' | 'event';
  classId?: number;
  authorId: number;
  status: 'active' | 'inactive';
  createdAt?: string;
  updatedAt?: string;
}

// Generic API client
class ApiClient {
  private baseURL: string;
  private token: string | null = null;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
  }

  setToken(token: string) {
    this.token = token;
  }

  clearToken() {
    this.token = null;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseURL}${endpoint}`;
    const headers: Record<string, string> = {
      'Accept': 'application/json',
      ...(options.headers as Record<string, string> || {}),
    };

    // Only set Content-Type for JSON requests, not for FormData
    if (!(options.body instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
    }

    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }

    if (DEBUG_API) {
      console.log('🌐 API:', { url, method: options.method || 'GET' });
    }

    try {
      // Add a minimal timeout so we fail fast on network stalls
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000);
      const response = await fetch(url, {
        ...options,
        headers,
        signal: controller.signal,
      });
      clearTimeout(timeout);

      if (DEBUG_API) {
        console.log('📊 Status:', response.status, response.statusText);
      }

      let data;
      try {
        data = await response.json();
        if (DEBUG_API) {
          console.log('📦 Data:', data);
        }
      } catch (parseError) {
        if (DEBUG_API) {
          console.log('⚠️ Response is not JSON, trying to get text:', parseError);
        }
        // If response is not JSON (like for file uploads), try to get text
        const textResponse = await response.text();
        if (DEBUG_API) {
          console.log('📄 Text response:', textResponse);
        }
        // Try to parse as JSON if it looks like JSON
        try {
          data = JSON.parse(textResponse);
        } catch (finalError) {
          console.error('❌ Failed to parse response as JSON or text:', finalError);
          return {
            success: false,
            error: 'Invalid response format from server'
          };
        }
      }

      if (!response.ok) {
        if (DEBUG_API) console.error('❌ API error:', data);
        return {
          success: false,
          error: data.error || `HTTP ${response.status}: ${response.statusText}`,
          errors: data.errors,
        };
      }

      // Handle the response structure properly
      if (data.success && data.data) {
        return {
          success: true,
          data: data.data,
        };
      } else if (data.success) {
        return {
          success: true,
          data: data,
        };
      } else {
        return {
          success: false,
          error: data.error || 'Unknown error',
        };
      }
    } catch (error) {
      if (DEBUG_API) console.error('❌ API request failed:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Network error',
      };
    }
  }

  // Authentication endpoints
  async login(email: string, password: string): Promise<ApiResponse<{ user: User; token: string }>> {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  async register(userData: {
    name: string;
    email: string;
    password: string;
    role: string;
    phone?: string;
    address?: string;
  }): Promise<ApiResponse<{ user: User; token: string }>> {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async getCurrentUser(): Promise<ApiResponse<User>> {
    return this.request('/auth/me');
  }

  // Profile endpoints
  async getProfile(): Promise<ApiResponse<User>> {
    return this.request('/profile');
  }

  async updateProfile(profileData: Partial<User>): Promise<ApiResponse<User>> {
    return this.request('/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData),
    });
  }

  async uploadProfileAvatar(file: File): Promise<ApiResponse<User>> {
    const formData = new FormData();
    formData.append('profile_image', file);
    
    return this.request('/profile/image', {
      method: 'PATCH',
      body: formData,
      headers: {
        // Don't set Content-Type for FormData, let the browser set it
      },
    });
  }

  async logout(): Promise<ApiResponse> {
    return this.request('/auth/logout', {
      method: 'POST',
    });
  }

  // Users endpoints
  async getUsers(): Promise<ApiResponse<User[]>> {
    return this.request('/users');
  }

  async getUser(id: number): Promise<ApiResponse<User>> {
    return this.request(`/users/${id}`);
  }

  async updateUser(id: number, userData: Partial<User>): Promise<ApiResponse<User>> {
    return this.request(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
  }

  async deleteUser(id: number): Promise<ApiResponse> {
    return this.request(`/users/${id}`, {
      method: 'DELETE',
    });
  }

  async createUser(userData: { name: string; email: string; password: string; role: 'admin'|'teacher'|'parent'|'student'; phone?: string; address?: string }): Promise<ApiResponse<User>> {
    return this.request('/users', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  // Students endpoints
  async getStudents(): Promise<ApiResponse<Student[]>> {
    return this.request('/students');
  }

  async getStudent(id: number): Promise<ApiResponse<Student>> {
    return this.request(`/students/${id}`);
  }

  async createStudent(studentData: Omit<Student, 'id' | 'createdAt' | 'updatedAt'>): Promise<ApiResponse<Student>> {
    return this.request('/students', {
      method: 'POST',
      body: JSON.stringify(studentData),
    });
  }

  async updateStudent(id: number, studentData: Partial<Student>): Promise<ApiResponse<Student>> {
    return this.request(`/students/${id}`, {
      method: 'PUT',
      body: JSON.stringify(studentData),
    });
  }

  async deleteStudent(id: number): Promise<ApiResponse> {
    return this.request(`/students/${id}`, {
      method: 'DELETE',
    });
  }

  // Teachers endpoints
  async getTeachers(): Promise<ApiResponse<Teacher[]>> {
    return this.request('/teachers');
  }

  async getTeacher(id: number): Promise<ApiResponse<Teacher>> {
    return this.request(`/teachers/${id}`);
  }

  async createTeacher(teacherData: Omit<Teacher, 'id' | 'createdAt' | 'updatedAt'>): Promise<ApiResponse<Teacher>> {
    return this.request('/teachers', {
      method: 'POST',
      body: JSON.stringify(teacherData),
    });
  }

  async updateTeacher(id: number, teacherData: Partial<Teacher>): Promise<ApiResponse<Teacher>> {
    return this.request(`/teachers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(teacherData),
    });
  }

  async deleteTeacher(id: number): Promise<ApiResponse> {
    return this.request(`/teachers/${id}`, {
      method: 'DELETE',
    });
  }

  // Teacher dashboard endpoint
  async getTeacherDashboard(teacherId: number): Promise<ApiResponse<{
    totalStudents: number;
    classesToday: number;
    pendingGrades: number;
    newSubmissions: number;
    todaySchedule: Array<{
      subject: string;
      class: string;
      time: string;
      duration: string;
    }>;
    recentActivity: Array<{
      action: string;
      time: string;
      class: string;
    }>;
    classPerformance: Array<{
      className: string;
      subject: string;
      performance: number;
    }>;
  }>> {
    return this.request(`/teachers/dashboard/${teacherId}`);
  }

  // Get students for a teacher's classes
  async getTeacherStudents(teacherId: number): Promise<ApiResponse<Array<{
    classId: number;
    className: string;
    classGrade: string;
    students: Array<{
      id: number;
      name: string;
      rollNumber: string;
      email: string;
    }>;
  }>>> {
    return this.request(`/teachers/${teacherId}/students`);
  }

  // Classes endpoints
  async getClasses(): Promise<ApiResponse<Class[]>> {
    return this.request('/classes');
  }

  async getClass(id: number): Promise<ApiResponse<Class>> {
    return this.request(`/classes/${id}`);
  }

  async createClass(classData: Omit<Class, 'id' | 'createdAt' | 'updatedAt'>): Promise<ApiResponse<Class>> {
    return this.request('/classes', {
      method: 'POST',
      body: JSON.stringify(classData),
    });
  }

  async updateClass(id: number, classData: Partial<Class>): Promise<ApiResponse<Class>> {
    return this.request(`/classes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(classData),
    });
  }

  async deleteClass(id: number): Promise<ApiResponse> {
    return this.request(`/classes/${id}`, {
      method: 'DELETE',
    });
  }

  async assignStudentsRandomly(): Promise<ApiResponse<{ message: string; assigned: number; assignments: any[] }>> {
    return this.request('/classes/assign-random', {
      method: 'POST',
    });
  }

  // Subjects endpoints
  async getSubjects(): Promise<ApiResponse<{ id: number; name: string; code: string; description?: string; created_at?: string }[]>> {
    return this.request('/subjects');
  }
  async createSubject(data: { name: string; code: string; description?: string }): Promise<ApiResponse<{ id: number; name: string; code: string; description?: string }>> {
    return this.request('/subjects', { method: 'POST', body: JSON.stringify(data) });
  }
  async updateSubject(id: number, data: Partial<{ name: string; code: string; description?: string }>): Promise<ApiResponse<{ id: number; name: string; code: string; description?: string }>> {
    return this.request(`/subjects/${id}`, { method: 'PUT', body: JSON.stringify(data) });
  }
  async deleteSubject(id: number): Promise<ApiResponse> {
    return this.request(`/subjects/${id}`, { method: 'DELETE' });
  }

  // Attendance endpoints
  async getAttendance(): Promise<ApiResponse<Attendance[]>> {
    return this.request('/attendance');
  }

  async getStudentAttendance(studentId: number): Promise<ApiResponse<Attendance[]>> {
    return this.request(`/attendance/student/${studentId}`);
  }

  async createAttendance(attendanceData: Omit<Attendance, 'id' | 'createdAt' | 'updatedAt'>): Promise<ApiResponse<Attendance>> {
    return this.request('/attendance', {
      method: 'POST',
      body: JSON.stringify(attendanceData),
    });
  }

  async updateAttendance(id: number, attendanceData: Partial<Attendance>): Promise<ApiResponse<Attendance>> {
    return this.request(`/attendance/${id}`, {
      method: 'PUT',
      body: JSON.stringify(attendanceData),
    });
  }

  async deleteAttendance(id: number): Promise<ApiResponse> {
    return this.request(`/attendance/${id}`, {
      method: 'DELETE',
    });
  }

  // Grades endpoints
  async getGrades(): Promise<ApiResponse<Grade[]>> {
    return this.request('/grades');
  }

  async getStudentGrades(studentId: number): Promise<ApiResponse<Grade[]>> {
    return this.request(`/grades/student/${studentId}`);
  }

  async createGrade(gradeData: Omit<Grade, 'id' | 'createdAt' | 'updatedAt'>): Promise<ApiResponse<Grade>> {
    return this.request('/grades', {
      method: 'POST',
      body: JSON.stringify(gradeData),
    });
  }

  async updateGrade(id: number, gradeData: Partial<Grade>): Promise<ApiResponse<Grade>> {
    return this.request(`/grades/${id}`, {
      method: 'PUT',
      body: JSON.stringify(gradeData),
    });
  }

  async deleteGrade(id: number): Promise<ApiResponse> {
    return this.request(`/grades/${id}`, {
      method: 'DELETE',
    });
  }

  // Assignments endpoints
  async getAssignments(): Promise<ApiResponse<Assignment[]>> {
    return this.request('/assignments');
  }

  async getAssignment(id: number): Promise<ApiResponse<Assignment>> {
    return this.request(`/assignments/${id}`);
  }

  async createAssignment(assignmentData: {
    title: string;
    description: string;
    class_id: number;
    subject_id: number;
    due_date: string;
    max_score: number;
  }): Promise<ApiResponse<Assignment>> {
    return this.request('/assignments', {
      method: 'POST',
      body: JSON.stringify(assignmentData),
    });
  }

  async updateAssignment(id: number, assignmentData: Partial<Assignment>): Promise<ApiResponse<Assignment>> {
    return this.request(`/assignments/${id}`, {
      method: 'PUT',
      body: JSON.stringify(assignmentData),
    });
  }

  async deleteAssignment(id: number): Promise<ApiResponse> {
    return this.request(`/assignments/${id}`, {
      method: 'DELETE',
    });
  }

  // Get assignments for a teacher's classes
  async getTeacherAssignments(teacherId: number): Promise<ApiResponse<Array<Assignment>>> {
    return this.request(`/assignments/teacher/${teacherId}`);
  }

  // Get assignments for a student's class
  async getStudentAssignments(classId: number): Promise<ApiResponse<Array<{
    id: number;
    title: string;
    description: string;
    class_id: number;
    due_date: string;
    max_score: number;
    created_at: string;
    class_name: string;
    grade: string;
    subject_name: string;
  }>>> {
    return this.request(`/assignments?class_id=${classId}`);
  }

  // Get assignments for current student (based on their class)
  async getMyAssignments(): Promise<ApiResponse<Array<{
    id: number;
    title: string;
    description: string;
    class_id: number;
    due_date: string;
    max_score: number;
    created_at: string;
    class_name: string;
    grade: string;
    subject_name: string;
    created_by_name: string;
  }>>> {
    return this.request('/assignments');
  }

  // Submit assignment
  async submitAssignment(assignmentId: number, submissionData: FormData): Promise<ApiResponse> {
    return this.request(`/assignments/${assignmentId}/submit`, {
      method: 'POST',
      body: submissionData,
    });
  }

  // Get my assignment submissions
  async getMySubmissions(): Promise<ApiResponse<Array<{
    id: number;
    assignment_id: number;
    assignment_title: string;
    file_path: string;
    notes: string;
    submitted_at: string;
    graded_at: string;
    score: number;
    max_score: number;
    feedback: string;
  }>>> {
    return this.request('/assignments/submissions');
  }

  // Download assignment as CSV
  async downloadAssignment(assignmentId: number): Promise<Blob> {
    const response = await fetch(`${this.baseURL}/assignments/${assignmentId}/download`, {
      headers: {
        'Authorization': `Bearer ${this.token}`,
        'Accept': 'text/csv',
      },
    });
    
    if (!response.ok) {
      throw new Error('Failed to download assignment');
    }
    
    return response.blob();
  }

  // Resources endpoints
  async getResources(): Promise<ApiResponse<Resource[]>> {
    return this.request('/resources');
  }

  // Get resources for current student (based on their class)
  async getMyResources(): Promise<ApiResponse<Array<{
    id: number;
    title: string;
    description: string;
    file_path: string;
    file_type: string;
    file_size: number;
    class_id: number;
    subject_id: number;
    created_at: string;
    class_name: string;
    grade: string;
    subject_name: string;
    uploaded_by_name: string;
  }>>> {
    return this.request('/resources');
  }

  // Download resource file
  async downloadResource(resourceId: number): Promise<Blob> {
    const response = await fetch(`${this.baseURL}/resources/${resourceId}/download`, {
      headers: {
        'Authorization': `Bearer ${this.token}`,
      },
    });
    
    if (!response.ok) {
      throw new Error('Failed to download resource');
    }
    
    return response.blob();
  }

  async getResource(id: number): Promise<ApiResponse<Resource>> {
    return this.request(`/resources/${id}`);
  }

  async createResource(resourceData: {
    title: string;
    description: string;
    file_path: string;
    file_type: string;
    file_size: number;
    class_id: number;
    subject_id: number;
  }): Promise<ApiResponse<Resource>> {
    return this.request('/resources', {
      method: 'POST',
      body: JSON.stringify(resourceData),
    });
  }

  async updateResource(id: number, resourceData: Partial<Resource>): Promise<ApiResponse<Resource>> {
    return this.request(`/resources/${id}`, {
      method: 'PUT',
      body: JSON.stringify(resourceData),
    });
  }

  async deleteResource(id: number): Promise<ApiResponse> {
    return this.request(`/resources/${id}`, {
      method: 'DELETE',
    });
  }

  async getTeacherResources(teacherId: number): Promise<ApiResponse<Array<{
    id: number;
    title: string;
    description: string;
    file_path: string;
    file_type: string;
    file_size: number;
    class_id: number;
    subject_id: number;
    created_at: string;
    class_name: string;
    grade: string;
    subject_name: string;
  }>>> {
    return this.request(`/resources/teacher/${teacherId}`);
  }

  async getTeacherAssignmentsForGrading(teacherId: number): Promise<ApiResponse<Array<{
    id: number;
    title: string;
    description: string;
    class_id: number;
    due_date: string;
    max_score: number;
    created_at: string;
    class_name: string;
    grade: string;
    subject_name: string;
  }>>> {
    return this.request(`/assignments/teacher/${teacherId}`);
  }

  // Announcements
  async getAnnouncements(params?: any) {
    try {
      let url = '/announcements'
      if (params) {
        const queryParams = new URLSearchParams()
        Object.entries(params).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            queryParams.append(key, value.toString())
          }
        })
        url += `?${queryParams.toString()}`
      }
      
      const response = await this.request(url, { method: 'GET' })
      return response
    } catch (error) {
      console.error('Error fetching announcements:', error)
      throw error
    }
  }

  // Get announcements for current student
  async getMyAnnouncements(): Promise<ApiResponse<Array<{
    id: number;
    title: string;
    content: string;
    type: string;
    target_audience: string;
    class_id: number;
    created_by: number;
    created_at: string;
    class_name: string;
    grade: string;
    created_by_name: string;
  }>>> {
    return this.request('/announcements');
  }

  async createAnnouncement(data: any) {
    try {
      const response = await this.request('/announcements', {
        method: 'POST',
        body: JSON.stringify(data),
      })
      return response
    } catch (error) {
      console.error('Error creating announcement:', error)
      throw error
    }
  }

  async updateAnnouncement(id: number, data: any) {
    try {
      const response = await this.request(`/announcements/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      })
      return response
    } catch (error) {
      console.error('Error updating announcement:', error)
      throw error
    }
  }

  async deleteAnnouncement(id: number) {
    try {
      const response = await this.request(`/announcements/${id}`, {
        method: 'DELETE',
      })
      return response
    } catch (error) {
      console.error('Error deleting announcement:', error)
      throw error
    }
  }

  // Notifications
  async createNotification(data: any) {
    try {
      const response = await this.request('/notifications', {
        method: 'POST',
        body: JSON.stringify(data),
      })
      return response.data
    } catch (error) {
      console.error('Error creating notification:', error)
      throw error
    }
  }

  async getNotifications() {
    try {
      const response = await this.request('/notifications')
      return response.data
    } catch (error) {
      console.error('Error fetching notifications:', error)
      throw error
    }
  }

  async markNotificationAsRead(id: number) {
    try {
      const response = await this.request(`/notifications/${id}/read`, {
        method: 'PUT',
      })
      return response.data
    } catch (error) {
      console.error('Error marking notification as read:', error)
      throw error
    }
  }

  // Settings endpoints
  async getRegistrationSettings(): Promise<ApiResponse<{ isOpen: boolean; startDate: string | null; endDate: string | null }>> {
    return this.request('/settings/registration');
  }

  async updateRegistrationSettings(settings: { isOpen: boolean; startDate: string | null; endDate: string | null }): Promise<ApiResponse<{ isOpen: boolean; startDate: string | null; endDate: string | null }>> {
    return this.request('/settings/registration', {
      method: 'PUT',
      body: JSON.stringify(settings),
    });
  }

  // Registrations endpoints
  async createRegistration(payload: {
    studentType: 'new' | 'existing';
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    studentId?: string | null;
    currentClass?: string | null;
    nextClass?: string | null;
  }): Promise<ApiResponse<{ id: number }>> {
    return this.request('/registrations', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async listRegistrations(params?: { status?: 'submitted' | 'pending_review' | 'approved' | 'rejected'; page?: number; limit?: number }): Promise<ApiResponse<{ items: RegistrationItem[]; page: number; limit: number; total: number }>> {
    const query = new URLSearchParams();
    if (params?.status) query.set('status', params.status);
    if (params?.page) query.set('page', String(params.page));
    if (params?.limit) query.set('limit', String(params.limit));
    const qs = query.toString();
    return this.request(`/registrations${qs ? `?${qs}` : ''}`);
  }

  async updateRegistrationStatus(id: number, status: RegistrationItem['status']): Promise<ApiResponse> {
    return this.request(`/registrations/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  }

  async listRegistrationDocuments(id: number): Promise<ApiResponse<RegistrationDocument[]>> {
    return this.request(`/registrations/${id}/documents`);
  }

  // Analytics endpoints
  async getAnalyticsSummary(): Promise<ApiResponse<{
    totalStudents: number;
    activeTeachers: number;
    monthlyRevenue: number;
    attendanceRate: number | null;
  }>> {
    return this.request('/analytics/summary');
  }

  async getAttendanceAnalytics(): Promise<ApiResponse<{
    today: { total: number; present: number; absent: number; late: number; percentage: number };
    yesterday: { total: number; present: number; absent: number; late: number };
    classAttendance: Array<{ class: string; present: number; absent: number; late: number; total: number; percentage: number }>;
    studentAttendance: Array<{ id: string; student: string; class: string; present: number; absent: number; late: number; total: number; percentage: number; lastAbsent: string | null }>;
    alerts: Array<{ id: string; student: string; class: string; attendanceRate: number; consecutiveAbsences: number; lastAbsent: string; totalAbsences: number; totalLates: number; totalPresent: number }>;
  }>> {
    return this.request('/analytics/attendance');
  }

  // Dashboard summary (alias for analytics summary)
  async getDashboardSummary(): Promise<ApiResponse<{ totalStudents: number; activeTeachers: number; monthlyRevenue: number; attendanceRate: number | null }>> {
    return this.request('/analytics/summary');
  }

  // Events endpoints
  async getEvents(params?: { type?: string; priority?: string; date?: string; page?: number; limit?: number }): Promise<ApiResponse<{
    count: number;
    total: number;
    page: number;
    limit: number;
    data: Array<{
      id: number;
      title: string;
      type: string;
      date: string;
      time: string;
      location: string;
      attendees: string;
      description: string;
      priority: string;
      created_by: number;
      created_at: string;
      updated_at: string;
    }>;
  }>> {
    const query = new URLSearchParams();
    if (params?.type) query.set('type', params.type);
    if (params?.priority) query.set('priority', params.priority);
    if (params?.date) query.set('date', params.date);
    if (params?.page) query.set('page', String(params.page));
    if (params?.limit) query.set('limit', String(params.limit));
    const qs = query.toString();
    return this.request(`/events${qs ? `?${qs}` : ''}`);
  }

  async getEvent(id: number): Promise<ApiResponse<{
    id: number;
    title: string;
    type: string;
    date: string;
    time: string;
    location: string;
    attendees: string;
    description: string;
    priority: string;
    created_by: number;
    created_at: string;
    updated_at: string;
  }>> {
    return this.request(`/events/${id}`);
  }

  async createEvent(data: {
    title: string;
    type: string;
    date: string;
    time: string;
    location: string;
    attendees?: string;
    priority: 'low' | 'medium' | 'high';
    description?: string;
  }): Promise<ApiResponse<{
    id: number;
    title: string;
    type: string;
    date: string;
    time: string;
    location: string;
    attendees: string;
    description: string;
    priority: string;
    created_by: number;
    created_at: string;
    updated_at: string;
  }>> {
    return this.request('/events', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateEvent(id: number, data: {
    title: string;
    type: string;
    date: string;
    time: string;
    location: string;
    attendees?: string;
    priority: 'low' | 'medium' | 'high';
    description?: string;
  }): Promise<ApiResponse<{
    id: number;
    title: string;
    type: string;
    date: string;
    time: string;
    location: string;
    attendees: string;
    description: string;
    priority: string;
    created_by: number;
    created_at: string;
    updated_at: string;
  }>> {
    return this.request(`/events/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteEvent(id: number): Promise<ApiResponse<{ message: string }>> {
    return this.request(`/events/${id}`, {
      method: 'DELETE',
    });
  }

  async getUpcomingEvents(limit?: number): Promise<ApiResponse<{
    count: number;
    data: Array<{
      id: number;
      title: string;
      type: string;
      date: string;
      time: string;
      location: string;
      attendees: string;
      description: string;
      priority: string;
      created_at: string;
    }>;
  }>> {
    const query = new URLSearchParams();
    if (limit) query.set('limit', String(limit));
    const qs = query.toString();
    return this.request(`/events/upcoming${qs ? `?${qs}` : ''}`);
  }

  // Holidays endpoints
  async getHolidays(params?: { type?: string; year?: number; page?: number; limit?: number }): Promise<ApiResponse<{
    count: number;
    total: number;
    page: number;
    limit: number;
    data: Array<{
      id: number;
      name: string;
      date: string;
      type: string;
      description: string;
      created_by: number;
      created_at: string;
      updated_at: string;
    }>;
  }>> {
    const query = new URLSearchParams();
    if (params?.type) query.set('type', params.type);
    if (params?.year) query.set('year', String(params.year));
    if (params?.page) query.set('page', String(params.page));
    if (params?.limit) query.set('limit', String(params.limit));
    const qs = query.toString();
    return this.request(`/holidays${qs ? `?${qs}` : ''}`);
  }

  async getHoliday(id: number): Promise<ApiResponse<{
    id: number;
    name: string;
    date: string;
    type: string;
    description: string;
    created_by: number;
    created_at: string;
    updated_at: string;
  }>> {
    return this.request(`/holidays/${id}`);
  }

  async createHoliday(data: {
    name: string;
    date: string;
    type: string;
    description?: string;
  }): Promise<ApiResponse<{
    id: number;
    name: string;
    date: string;
    type: string;
    description: string;
    created_by: number;
    created_at: string;
    updated_at: string;
  }>> {
    return this.request('/holidays', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateHoliday(id: number, data: {
    name: string;
    date: string;
    type: string;
    description?: string;
  }): Promise<ApiResponse<{
    id: number;
    name: string;
    date: string;
    type: string;
    description: string;
    created_by: number;
    created_at: string;
    updated_at: string;
  }>> {
    return this.request(`/holidays/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteHoliday(id: number): Promise<ApiResponse<{ message: string }>> {
    return this.request(`/holidays/${id}`, {
      method: 'DELETE',
    });
  }

  async getUpcomingHolidays(limit?: number): Promise<ApiResponse<{
    count: number;
    data: Array<{
      id: number;
      name: string;
      date: string;
      type: string;
      description: string;
      created_at: string;
    }>;
  }>> {
    const query = new URLSearchParams();
    if (limit) query.set('limit', String(limit));
    const qs = query.toString();
    return this.request(`/holidays/upcoming${qs ? `?${qs}` : ''}`);
  }

  // Academic Overview methods
  async getAcademicOverview(): Promise<ApiResponse<{
    overview: {
      totalStudents: number;
      overallAverage: number;
      totalAssessments: number;
      subjectsTaught: number;
      excellentStudents: number;
      atRiskStudents: number;
    };
    performanceDistribution: Array<{
      performance_level: string;
      student_count: number;
    }>;
    topPerformers: Array<{
      student_name: string;
      roll_number: string;
      class_name: string;
      grade: string;
      gpa_percentage: number;
      gpa_4_scale: number;
      total_assessments: number;
    }>;
    studentsAtRisk: Array<{
      id: number;
      student_name: string;
      roll_number: string;
      class_name: string;
      grade: string;
      gpa_percentage: number;
      gpa_4_scale: number;
      total_assessments: number;
      attendance_rate: number;
    }>;
    subjectPerformance: Array<{
      subject_name: string;
      subject_code: string;
      average_score: number;
      highest_score: number;
      lowest_score: number;
      students_enrolled: number;
      total_assessments: number;
      pass_rate: number;
    }>;
    assignmentStats: {
      total_assignments: number;
      upcoming_assignments: number;
      past_due_assignments: number;
    };
    classPerformance: Array<{
      class_name: string;
      grade: string;
      student_count: number;
      class_average: number;
      total_assessments: number;
    }>;
  }>> {
    return this.request('/academic/overview');
  }

  async getStudentAcademicDetails(studentId: number): Promise<ApiResponse<{
    student: {
      id: number;
      student_name: string;
      roll_number: string;
      class_name: string;
      grade: string;
      date_of_birth: string;
      gender: string;
    };
    overallGPA: number;
    subjectGrades: Array<{
      subject_name: string;
      subject_code: string;
      average_score: number;
      highest_score: number;
      lowest_score: number;
      assessment_count: number;
      letter_grade: string;
    }>;
    recentGrades: Array<{
      assessment_name: string;
      assessment_type: string;
      score: number;
      max_score: number;
      percentage: number;
      created_at: string;
      subject_name: string;
    }>;
    attendanceSummary: Array<{
      status: string;
      count: number;
    }>;
  }>> {
    return this.request(`/academic/student/${studentId}`);
  }

  async getSubjectPerformanceChart(): Promise<ApiResponse<Array<{
    subject: string;
    average: number;
    highest: number;
    lowest: number;
    passRate: number;
  }>>> {
    return this.request('/academic/subject-performance');
  }

  // Fee Management methods
  async getFeeOverview(): Promise<ApiResponse<{
    overview: {
      totalStudents: number;
      totalExpectedRevenue: number;
      totalCollected: number;
      totalPending: number;
      collectionRate: number;
      fullyPaidStudents: number;
      partialPaidStudents: number;
      pendingStudents: number;
      overdueStudents: number;
      pendingApprovals: number;
    };
    recentTransactions: Array<{
      id: number;
      amount: number;
      payment_method: string;
      payment_date: string;
      status: string;
      approval_status: string;
      receipt_number: string;
      student_name: string;
      parent_name: string;
      class_name: string;
    }>;
  }>> {
    return this.request('/fees/overview');
  }

  async getFeeRecords(params: {
    search?: string;
    status?: string;
    page?: number;
    limit?: number;
  } = {}): Promise<ApiResponse<{
    records: Array<{
      id: number;
      student_id: number;
      student_name: string;
      student_email: string;
      parent_name: string;
      parent_email: string;
      parent_phone: string;
      roll_number: string;
      class_name: string;
      grade: string;
      total_fee_amount: number;
      discount_amount: number;
      final_fee_amount: number;
      paid_amount: number;
      pending_amount: number;
      due_date: string;
      status: string;
      last_payment_date: string | null;
    }>;
    pagination: {
      page: number;
      limit: number;
      total: number;
      pages: number;
    };
  }>> {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        queryParams.append(key, value.toString());
      }
    });
    
    return this.request(`/fees/records?${queryParams.toString()}`);
  }

  async getPendingPaymentApprovals(): Promise<ApiResponse<Array<{
    id: number;
    amount: number;
    payment_method: string;
    payment_date: string;
    transaction_id: string | null;
    receipt_number: string;
    notes: string;
    created_at: string;
    student_name: string;
    parent_name: string;
    parent_email: string;
    parent_phone: string;
    roll_number: string;
    class_name: string;
    final_fee_amount: number;
    already_paid: number | null;
  }>>> {
    return this.request('/fees/pending-approvals');
  }

  async approvePayment(paymentId: number, action: 'approve' | 'reject', rejectionReason?: string): Promise<ApiResponse<{
    message: string;
  }>> {
    return this.request(`/fees/payments/${paymentId}/approve`, {
      method: 'PUT',
      body: JSON.stringify({
        action,
        rejectionReason
      }),
    });
  }

  async getStudentPayments(studentId: number): Promise<ApiResponse<Array<{
    id: number;
    amount: number;
    payment_method: string;
    payment_date: string;
    status: string;
    approval_status: string;
    transaction_id: string | null;
    receipt_number: string;
    notes: string;
    rejection_reason: string | null;
    approved_by_name: string | null;
  }>>> {
    return this.request(`/fees/student/${studentId}/payments`);
  }

  // Create payment (Parent only)
  async createPayment(paymentData: {
    student_fee_id: number;
    amount: number;
    payment_method: 'cash' | 'bank_transfer' | 'credit_card' | 'debit_card' | 'check' | 'online';
    notes?: string;
  }): Promise<ApiResponse<{
    id: number;
    amount: number;
    payment_method: string;
    payment_date: string;
    status: string;
    approval_status: string;
    receipt_number: string;
    notes: string | null;
    final_fee_amount: number;
    student_name: string;
    parent_name: string;
  }>> {
    return this.request('/fees/payments', {
      method: 'POST',
      body: JSON.stringify(paymentData),
    });
  }

  // Teacher profile endpoints
  async getTeacherProfile(): Promise<ApiResponse<{
    id: number;
    name: string;
    email: string;
    role: string;
    profile_image?: string;
    phone?: string;
    address?: string;
    created_at: string;
    updated_at: string;
    employee_id: string;
    subject?: string;
    qualification?: string;
    experience_years?: number;
  }>> {
    return this.request('/teachers/profile');
  }

  async updateTeacherProfile(profileData: {
    name?: string;
    email?: string;
    phone?: string;
    address?: string;
    subject?: string;
    qualification?: string;
    experience_years?: number;
  }): Promise<ApiResponse<{
    id: number;
    name: string;
    email: string;
    role: string;
    profile_image?: string;
    phone?: string;
    address?: string;
    created_at: string;
    updated_at: string;
    employee_id: string;
    subject?: string;
    qualification?: string;
    experience_years?: number;
  }>> {
    return this.request('/teachers/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData),
    });
  }

  // Change password
  async changePassword(passwordData: {
    current_password: string;
    new_password: string;
  }): Promise<ApiResponse<{ message: string }>> {
    return this.request('/auth/change-password', {
      method: 'PUT',
      body: JSON.stringify(passwordData),
    });
  }
}

// Create and export the API client instance
export const apiClient = new ApiClient(API_BASE_URL);

// Helper function to get token from localStorage
export const getStoredToken = (): string | null => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('authToken');
  }
  return null;
};

// Helper function to set token in localStorage
export const setStoredToken = (token: string): void => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('authToken', token);
  }
};

// Helper function to remove token from localStorage
export const removeStoredToken = (): void => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('authToken');
  }
};

// Initialize API client with stored token
export const initializeApiClient = (): void => {
  const token = getStoredToken();
  if (token) {
    apiClient.setToken(token);
  }
};

// Types for registrations
export interface RegistrationItem {
  id: number;
  studentType: 'new' | 'existing';
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  studentId?: string | null;
  currentClass?: string | null;
  nextClass?: string | null;
  status: 'submitted' | 'pending_review' | 'approved' | 'rejected';
  submittedAt: string;
  updatedAt: string;
}

export interface RegistrationDocument {
  id: number;
  registrationId: number;
  docType?: string | null;
  originalName?: string | null;
  mimeType?: string | null;
  filePath: string; // relative path served from /uploads
  uploadedAt: string;
}
