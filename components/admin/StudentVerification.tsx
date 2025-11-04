'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { CheckCircle, XCircle, Search, Shield, User, Mail, GraduationCap, MapPin } from 'lucide-react';
import { useRouter } from 'next/navigation';

type Student = {
  id: string;
  email: string;
  full_name: string | null;
  student_id: string | null;
  campus_name: string | null;
  verified_student: boolean;
  role: 'student' | 'admin';
  created_at: string;
};

export function StudentVerification() {
  const [students, setStudents] = useState<Student[]>([]);
  const [filteredStudents, setFilteredStudents] = useState<Student[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [processing, setProcessing] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();
  const router = useRouter();

  const fetchStudents = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('role', 'student')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching students:', error);
      setLoading(false);
      return;
    }

    setStudents(data || []);
    setFilteredStudents(data || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredStudents(students);
      return;
    }

    const filtered = students.filter(
      (student) =>
        student.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.student_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.campus_name?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredStudents(filtered);
  }, [searchTerm, students]);

  const toggleVerification = async (studentId: string, currentStatus: boolean) => {
    setProcessing(studentId);
    setSuccess(null);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setProcessing(null);
      return;
    }

    // Verify admin role
    const { data: adminProfile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (adminProfile?.role !== 'admin') {
      setProcessing(null);
      setSuccess('Only admins can verify students');
      return;
    }

    const newStatus = !currentStatus;

    const { error } = await supabase
      .from('profiles')
      .update({
        verified_student: newStatus,
        updated_at: new Date().toISOString(),
      })
      .eq('id', studentId);

    if (error) {
      console.error('Error updating verification:', error);
      setProcessing(null);
      setSuccess(`Error: ${error.message}`);
      return;
    }

    setProcessing(null);
    setSuccess(
      newStatus
        ? `Student verified successfully! They can now post products.`
        : `Student verification revoked. They cannot post new products.`
    );

    // Refresh the list
    await fetchStudents();
    router.refresh();

    // Clear success message after 3 seconds
    setTimeout(() => setSuccess(null), 3000);
  };

  const pendingCount = students.filter((s) => !s.verified_student).length;
  const verifiedCount = students.filter((s) => s.verified_student).length;

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-md p-12 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Loading students...</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-md">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-gray-800 flex items-center">
            <Shield className="h-6 w-6 mr-2 text-primary-600" />
            Student Verification Management
          </h2>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-blue-50 rounded-lg p-4">
            <p className="text-sm text-gray-600 mb-1">Total Students</p>
            <p className="text-2xl font-bold text-gray-800">{students.length}</p>
          </div>
          <div className="bg-yellow-50 rounded-lg p-4">
            <p className="text-sm text-gray-600 mb-1">Pending Verification</p>
            <p className="text-2xl font-bold text-yellow-600">{pendingCount}</p>
          </div>
          <div className="bg-green-50 rounded-lg p-4">
            <p className="text-sm text-gray-600 mb-1">Verified</p>
            <p className="text-2xl font-bold text-green-600">{verifiedCount}</p>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by name, email, student ID, or campus..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-gray-800 bg-white"
          />
        </div>

        {success && (
          <div className="mt-4 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
            {success}
          </div>
        )}
      </div>

      {/* Student List */}
      <div className="divide-y divide-gray-200">
        {filteredStudents.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-gray-600">No students found</p>
          </div>
        ) : (
          filteredStudents.map((student) => (
            <div key={student.id} className="p-6 hover:bg-gray-50 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-4 mb-3">
                    <div className="flex-shrink-0">
                      {student.verified_student ? (
                        <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
                          <CheckCircle className="h-6 w-6 text-green-600" />
                        </div>
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-yellow-100 flex items-center justify-center">
                          <XCircle className="h-6 w-6 text-yellow-600" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2 mb-1">
                        <h3 className="text-lg font-semibold text-gray-800">
                          {student.full_name || 'No Name'}
                        </h3>
                        <span
                          className={`px-2 py-1 rounded text-xs font-semibold ${
                            student.verified_student
                              ? 'bg-green-100 text-green-700'
                              : 'bg-yellow-100 text-yellow-700'
                          }`}
                        >
                          {student.verified_student ? 'Verified' : 'Pending'}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-sm text-gray-600">
                        <div className="flex items-center space-x-2">
                          <Mail className="h-4 w-4 text-gray-400" />
                          <span className="truncate">{student.email}</span>
                        </div>
                        {student.student_id && (
                          <div className="flex items-center space-x-2">
                            <GraduationCap className="h-4 w-4 text-gray-400" />
                            <span>{student.student_id}</span>
                          </div>
                        )}
                        {student.campus_name && (
                          <div className="flex items-center space-x-2">
                            <MapPin className="h-4 w-4 text-gray-400" />
                            <span>{student.campus_name}</span>
                          </div>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 mt-2">
                        Joined: {new Date(student.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => toggleVerification(student.id, student.verified_student)}
                    disabled={processing === student.id}
                    className={`px-4 py-2 rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                      student.verified_student
                        ? 'bg-yellow-600 text-white hover:bg-yellow-700'
                        : 'bg-green-600 text-white hover:bg-green-700'
                    }`}
                    title={student.verified_student ? 'Revoke Verification' : 'Verify Student'}
                  >
                    {processing === student.id ? (
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    ) : student.verified_student ? (
                      <>
                        <XCircle className="h-5 w-5 inline mr-2" />
                        Revoke
                      </>
                    ) : (
                      <>
                        <CheckCircle className="h-5 w-5 inline mr-2" />
                        Verify
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}


