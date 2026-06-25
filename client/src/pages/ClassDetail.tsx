import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { trpc } from "@/lib/trpc";
import { downloadFile } from "@/lib/download";
import { ArrowRight, Download, Edit2, Plus, Trash2 } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { useLocation, useRoute } from "wouter";
import { Button } from "@/components/ui/button";

export default function ClassDetail() {
  const [, params] = useRoute("/class/:classId");
  const [, setLocation] = useLocation();
  const classId = params?.classId ? parseInt(params.classId) : 0;

  const [isAddingStudent, setIsAddingStudent] = useState(false);
  const [editingStudentId, setEditingStudentId] = useState<number | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [className, setClassName] = useState("");

  // Get auth token
  const token = localStorage.getItem("auth_token") || "";

  // Form state
  const [formData, setFormData] = useState({
    studentName: "",
    studentPhone: "",
    parentPhone: "",
    schoolName: "",
    address: "",
  });

  // Fetch students
  const { data: students, isLoading, refetch } = trpc.students.list.useQuery(
    { token, classId },
    { enabled: !!token && classId > 0 }
  );

  // Create student mutation
  const createStudentMutation = trpc.students.create.useMutation({
    onSuccess: () => {
      toast.success("تم إضافة الطالب بنجاح");
      setFormData({ studentName: "", studentPhone: "", parentPhone: "", schoolName: "", address: "" });
      setIsAddingStudent(false);
      refetch();
    },
    onError: (error) => {
      toast.error("خطأ: " + error.message);
    },
  });

  // Update student mutation
  const updateStudentMutation = trpc.students.update.useMutation({
    onSuccess: () => {
      toast.success("تم تحديث الطالب بنجاح");
      setEditingStudentId(null);
      setFormData({ studentName: "", studentPhone: "", parentPhone: "", schoolName: "", address: "" });
      refetch();
    },
    onError: (error) => {
      toast.error("خطأ: " + error.message);
    },
  });

  // Delete student mutation
  const deleteStudentMutation = trpc.students.delete.useMutation({
    onSuccess: () => {
      toast.success("تم حذف الطالب بنجاح");
      refetch();
    },
    onError: (error) => {
      toast.error("خطأ: " + error.message);
    },
  });

  // Export PDF mutation
  const exportPDFMutation = trpc.students.exportPDF.useMutation({
    onSuccess: (data) => {
      const buffer = Buffer.from(data, "base64");
      downloadFile(buffer, `${className}.pdf`, "application/pdf");
      toast.success("تم تحميل ملف PDF");
    },
    onError: (error) => {
      toast.error("خطأ في التصدير: " + error.message);
    },
  });

  // Export DOC mutation
  const exportDOCMutation = trpc.students.exportDOC.useMutation({
    onSuccess: (data) => {
      const buffer = Buffer.from(data, "base64");
      downloadFile(buffer, `${className}.docx`, "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
      toast.success("تم تحميل ملف Word");
    },
    onError: (error) => {
      toast.error("خطأ في التصدير: " + error.message);
    },
  });

  // Export Excel mutation
  const exportExcelMutation = trpc.students.exportExcel.useMutation({
    onSuccess: (data) => {
      const buffer = Buffer.from(data, "base64");
      downloadFile(buffer, `${className}.xlsx`, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
      toast.success("تم تحميل ملف Excel");
    },
    onError: (error) => {
      toast.error("خطأ في التصدير: " + error.message);
    },
  });

  const handleAddStudent = async () => {
    if (!formData.studentName || !formData.studentPhone || !formData.parentPhone) {
      toast.error("يرجى ملء جميع الحقول المطلوبة");
      return;
    }

    createStudentMutation.mutate({
      token,
      classId,
      ...formData,
    });
  };

  const handleUpdateStudent = async (studentId: number) => {
    if (!formData.studentName) {
      toast.error("يرجى ملء اسم الطالب");
      return;
    }

    updateStudentMutation.mutate({
      token,
      studentId,
      classId,
      ...formData,
    });
  };

  const handleDeleteStudent = (studentId: number) => {
    if (confirm("هل أنت متأكد من حذف هذا الطالب؟")) {
      deleteStudentMutation.mutate({ token, studentId });
    }
  };

  const handleExportPDF = () => {
    setIsExporting(true);
    exportPDFMutation.mutate({ token, classId, className });
    setTimeout(() => setIsExporting(false), 1000);
  };

  const handleExportDOC = () => {
    setIsExporting(true);
    exportDOCMutation.mutate({ token, classId, className });
    setTimeout(() => setIsExporting(false), 1000);
  };

  const handleExportExcel = () => {
    setIsExporting(true);
    exportExcelMutation.mutate({ token, classId, className });
    setTimeout(() => setIsExporting(false), 1000);
  };

  if (!token) {
    setLocation("/login");
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4" dir="rtl">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setLocation("/dashboard")}
              className="p-2 hover:bg-gray-200 rounded-lg transition"
            >
              <ArrowRight className="w-6 h-6 text-gray-600" />
            </button>
            <h1 className="text-3xl font-bold text-gray-800">{className}</h1>
          </div>

          <div className="flex gap-2">
            <Button
              onClick={handleExportPDF}
              disabled={isExporting}
              className="bg-red-600 hover:bg-red-700 text-white flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              تصدير PDF
            </Button>
            <Button
              onClick={handleExportDOC}
              disabled={isExporting}
              className="bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              تصدير Word
            </Button>
            <Button
              onClick={handleExportExcel}
              disabled={isExporting}
              className="bg-green-600 hover:bg-green-700 text-white flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              تصدير Excel
            </Button>
          </div>
        </div>

        {/* Add Student Dialog */}
        <Dialog open={isAddingStudent} onOpenChange={setIsAddingStudent}>
          <DialogTrigger asChild>
            <Button className="mb-6 bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2">
              <Plus className="w-4 h-4" />
              إضافة طالب جديد
            </Button>
          </DialogTrigger>
          <DialogContent dir="rtl">
            <DialogHeader>
              <DialogTitle>إضافة طالب جديد</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label>اسم الطالب</Label>
                <Input
                  value={formData.studentName}
                  onChange={(e) => setFormData({ ...formData, studentName: e.target.value })}
                  placeholder="أدخل اسم الطالب"
                  className="text-right"
                />
              </div>
              <div>
                <Label>رقم موبيل الطالب</Label>
                <Input
                  value={formData.studentPhone}
                  onChange={(e) => setFormData({ ...formData, studentPhone: e.target.value })}
                  placeholder="أدخل رقم الموبيل"
                  className="text-right"
                />
              </div>
              <div>
                <Label>رقم موبيل ولي الأمر</Label>
                <Input
                  value={formData.parentPhone}
                  onChange={(e) => setFormData({ ...formData, parentPhone: e.target.value })}
                  placeholder="أدخل رقم الموبيل"
                  className="text-right"
                />
              </div>
              <div>
                <Label>اسم المدرسة</Label>
                <Input
                  value={formData.schoolName}
                  onChange={(e) => setFormData({ ...formData, schoolName: e.target.value })}
                  placeholder="أدخل اسم المدرسة"
                  className="text-right"
                />
              </div>
              <div>
                <Label>المحل</Label>
                <Input
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="أدخل المحل"
                  className="text-right"
                />
              </div>
              <Button
                onClick={handleAddStudent}
                disabled={createStudentMutation.isPending}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white"
              >
                {createStudentMutation.isPending ? "جاري الإضافة..." : "إضافة الطالب"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Students Table */}
        <Card>
          {isLoading ? (
            <div className="flex justify-center items-center h-64">
              <Spinner />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-100">
                    <TableHead className="text-right">الإجراءات</TableHead>
                    <TableHead className="text-right">المحل</TableHead>
                    <TableHead className="text-right">اسم المدرسة</TableHead>
                    <TableHead className="text-right">رقم موبيل ولي الأمر</TableHead>
                    <TableHead className="text-right">رقم موبيل الطالب</TableHead>
                    <TableHead className="text-right">اسم الطالب</TableHead>
                    <TableHead className="text-right">الرقم</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {students && students.length > 0 ? (
                    students.map((student: any) => (
                      <TableRow key={student.id} className="hover:bg-gray-50">
                        <TableCell>
                          <div className="flex gap-2">
                            <button
                              onClick={() => {
                                setEditingStudentId(student.id);
                                setFormData({
                                  studentName: student.student_name,
                                  studentPhone: student.student_phone,
                                  parentPhone: student.parent_phone,
                                  schoolName: student.school_name,
                                  address: student.address,
                                });
                              }}
                              className="p-1 hover:bg-blue-100 rounded"
                            >
                              <Edit2 className="w-4 h-4 text-blue-600" />
                            </button>
                            <button
                              onClick={() => handleDeleteStudent(student.id)}
                              className="p-1 hover:bg-red-100 rounded"
                            >
                              <Trash2 className="w-4 h-4 text-red-600" />
                            </button>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">{student.address}</TableCell>
                        <TableCell className="text-right">{student.school_name}</TableCell>
                        <TableCell className="text-right">{student.parent_phone}</TableCell>
                        <TableCell className="text-right">{student.student_phone}</TableCell>
                        <TableCell className="text-right font-medium">{student.student_name}</TableCell>
                        <TableCell className="text-right">{student.row_number}</TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                        لا توجد طلاب في هذا الفصل
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
