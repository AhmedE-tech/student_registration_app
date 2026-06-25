import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getLoginUrl } from "@/const";
import { useLocation } from "wouter";
import { BookOpen, LogOut } from "lucide-react";

export default function Home() {
  const { user, isAuthenticated, logout } = useAuth();
  const [, navigate] = useLocation();

  const handleLogout = async () => {
    await logout();
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4" dir="rtl">
        <Card className="p-8 max-w-md text-center">
          <div className="mb-6">
            <BookOpen className="w-16 h-16 mx-auto text-blue-600 mb-4" />
            <h1 className="text-3xl font-bold text-gray-800 mb-2">تطبيق إدارة الطلاب</h1>
            <p className="text-gray-600">نظام متقدم لتسجيل وإدارة بيانات الطلاب</p>
          </div>
          <a href={getLoginUrl()}>
            <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white" size="lg">
              تسجيل الدخول
            </Button>
          </a>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100" dir="rtl">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-800">تطبيق إدارة الطلاب</h1>
          <div className="flex items-center gap-4">
            <span className="text-gray-600">مرحباً {user?.name}</span>
            <Button variant="outline" size="sm" onClick={handleLogout}>
              <LogOut className="w-4 h-4 ml-2" />
              تسجيل الخروج
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        <Card className="p-12 text-center">
          <BookOpen className="w-20 h-20 mx-auto text-blue-600 mb-6" />
          <h2 className="text-3xl font-bold text-gray-800 mb-4">مرحباً بك في التطبيق</h2>
          <p className="text-gray-600 mb-8">استخدم هذا التطبيق لإدارة بيانات الطلاب وتسجيلهم بسهولة</p>
          <Button
            size="lg"
            className="bg-blue-600 hover:bg-blue-700 text-white"
            onClick={() => navigate("/dashboard")}
          >
            الذهاب إلى لوحة التحكم
          </Button>
        </Card>
      </div>
    </div>
  );
}
