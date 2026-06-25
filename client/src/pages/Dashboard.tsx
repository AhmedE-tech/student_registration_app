import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Plus, Trash2, LogOut } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { useLocation } from "wouter";

interface Class {
  id: number;
  class_name: string;
  created_at: string;
}

interface User {
  id: number;
  email: string;
  username: string;
  name: string | null;
  role: string;
}

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const [user, setUser] = useState<User | null>(null);
  const [classes, setClasses] = useState<Class[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreatingClass, setIsCreatingClass] = useState(false);
  const [newClassName, setNewClassName] = useState("");
  const token = localStorage.getItem("auth_token");

  useEffect(() => {
    if (!token) {
      setLocation("/login");
      return;
    }

    // Load user from localStorage
    const userStr = localStorage.getItem("user");
    if (userStr) {
      setUser(JSON.parse(userStr));
    }

    // Fetch classes
    fetchClasses();
  }, [token, setLocation]);

  const fetchClasses = async () => {
    try {
      setIsLoading(true);
      const response = await fetch("/api/trpc/classes.list", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });

      const data = await response.json();
      if (data.result?.data) {
        setClasses(data.result.data);
      }
    } catch (error) {
      console.error("Error fetching classes:", error);
      toast.error("خطأ في تحميل الفصول");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateClass = async () => {
    if (!newClassName.trim()) {
      toast.error("يرجى إدخال اسم الفصل");
      return;
    }

    try {
      const response = await fetch("/api/trpc/classes.create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token,
          className: newClassName,
        }),
      });

      const data = await response.json();
      if (data.result?.data) {
        toast.success("تم إنشاء الفصل بنجاح");
        setNewClassName("");
        setIsCreatingClass(false);
        fetchClasses();
      } else {
        toast.error(data.result?.error || "خطأ في إنشاء الفصل");
      }
    } catch (error) {
      toast.error("خطأ في الاتصال");
      console.error(error);
    }
  };

  const handleDeleteClass = async (classId: number) => {
    if (!confirm("هل أنت متأكد من حذف هذا الفصل؟")) {
      return;
    }

    try {
      const response = await fetch("/api/trpc/classes.delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token,
          classId,
        }),
      });

      const data = await response.json();
      if (data.result?.data) {
        toast.success("تم حذف الفصل بنجاح");
        fetchClasses();
      } else {
        toast.error("خطأ في حذف الفصل");
      }
    } catch (error) {
      toast.error("خطأ في الاتصال");
      console.error(error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("auth_token");
    localStorage.removeItem("user");
    setLocation("/login");
    toast.success("تم تسجيل الخروج");
  };

  const handleClassClick = (classId: number) => {
    const selectedClass = classes.find((c) => c.id === classId);
    if (selectedClass) {
      localStorage.setItem("current_class_id", classId.toString());
      localStorage.setItem("current_class_name", selectedClass.class_name);
      setLocation(`/class/${classId}`);
    }
  };

  if (!token) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6" dir="rtl">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-800 mb-2">إدارة الفصول الدراسية</h1>
            <p className="text-gray-600">مرحباً {user?.name || user?.username || "المستخدم"}</p>
          </div>
          <Button
            onClick={handleLogout}
            className="bg-red-600 hover:bg-red-700 text-white flex items-center gap-2"
          >
            <LogOut className="w-4 h-4" />
            تسجيل الخروج
          </Button>
        </div>

        {/* Create Class Button */}
        <Dialog open={isCreatingClass} onOpenChange={setIsCreatingClass}>
          <DialogTrigger asChild>
            <Button className="mb-6 bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2">
              <Plus className="w-4 h-4" />
              إضافة فصل جديد
            </Button>
          </DialogTrigger>
          <DialogContent dir="rtl">
            <DialogHeader>
              <DialogTitle>إضافة فصل جديد</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label>اسم الفصل</Label>
                <Input
                  value={newClassName}
                  onChange={(e) => setNewClassName(e.target.value)}
                  placeholder="مثال: الصف الأول الإعدادي 2027"
                  className="text-right"
                />
              </div>
              <Button
                onClick={handleCreateClass}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white"
              >
                إنشاء الفصل
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Classes Grid */}
        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <Spinner />
          </div>
        ) : classes.length === 0 ? (
          <Card className="p-12 text-center">
            <p className="text-gray-500 text-lg">لا توجد فصول حالياً</p>
            <p className="text-gray-400 mt-2">ابدأ بإضافة فصل جديد</p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {classes.map((cls) => (
              <Card
                key={cls.id}
                className="p-6 hover:shadow-lg transition cursor-pointer group"
                onClick={() => handleClassClick(cls.id)}
              >
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-xl font-bold text-gray-800 group-hover:text-blue-600 transition">
                    {cls.class_name}
                  </h3>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteClass(cls.id);
                    }}
                    className="p-2 hover:bg-red-100 rounded-lg transition"
                  >
                    <Trash2 className="w-5 h-5 text-red-600" />
                  </button>
                </div>
                <p className="text-sm text-gray-500">
                  تم الإنشاء: {new Date(cls.created_at).toLocaleDateString("ar-EG")}
                </p>
                <Button className="w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white">
                  فتح الفصل
                </Button>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
