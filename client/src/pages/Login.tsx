import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import { BookOpen } from "lucide-react";

export default function Login() {
  const [, setLocation] = useLocation();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch("/api/trpc/auth.signin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (data.result?.data?.success) {
        toast.success("تم تسجيل الدخول بنجاح!");
        localStorage.setItem("auth_token", data.result.data.token);
        localStorage.setItem("user", JSON.stringify(data.result.data.user));
        setLocation("/dashboard");
      } else {
        toast.error(data.result?.data?.error || "بيانات دخول غير صحيحة");
      }
    } catch (error) {
      toast.error("خطأ في الاتصال");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4" dir="rtl">
      <Card className="w-full max-w-md p-8 shadow-lg">
        <div className="flex justify-center mb-6">
          <BookOpen className="w-12 h-12 text-blue-600" />
        </div>

        <h1 className="text-3xl font-bold text-center text-gray-800 mb-2">تسجيل الدخول</h1>
        <p className="text-center text-gray-600 mb-8">تطبيق إدارة الطلاب</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">البريد الإلكتروني</label>
            <Input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="example@email.com"
              required
              disabled={loading}
              className="text-right"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">كلمة المرور</label>
            <Input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="••••••••"
              required
              disabled={loading}
              className="text-right"
            />
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg font-medium"
          >
            {loading ? "جاري التسجيل..." : "تسجيل الدخول"}
          </Button>
        </form>

        <p className="text-center text-gray-600 mt-6">
          ليس لديك حساب؟{" "}
          <button
            onClick={() => setLocation("/signup")}
            className="text-blue-600 hover:text-blue-700 font-medium"
          >
            إنشاء حساب جديد
          </button>
        </p>
      </Card>
    </div>
  );
}
