"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Lock, Mail, Gem, EyeOff, Eye } from "lucide-react";
import { toast } from "sonner";
import loginSchema from "@/services/LoginSchema";
import { login } from '../lib/api/apiCalls'
import { useRouter } from "next/navigation";
import { useAuth } from "@/providers/Auth_provider";


export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, SetShowPassword] = useState(false)
  const router = useRouter();
  const { setAdmin } = useAuth()
  const handleLogin = async (e: React.FormEvent) => {
    try {
      e.preventDefault();
      const result = loginSchema.safeParse({ email, password });
      if (!result.success) {
        toast.error(result.error?.message);
        return;
      }


      setLoading(true);

      const res = await login({ email, password })
      // console.log('in loign ', res);
      if (res.success === true) {
        toast.success("Login successful");
        setAdmin(res.admin);
        router.push("/dashboard");
      }
      setLoading(false);
    } catch (error: any) {
      toast.error(error.message);
      setLoading(false);
    }

  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-amber-50 via-white to-amber-50">
      <div className="w-full max-w-md px-6">
        {/* Logo and Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center  mb-4">
            <img
              src="/purnima.png"
              className="w-[350px] h-auto"
            />
          </div>
          {/* <h1 className="text-3xl font-semibold text-gray-900">
            Purnima Jeweller
          </h1> */}
          <p className="text-amber-700 text-2xl mt-2">
            Admin Management Portal
          </p>
        </div>

        {/* Login Card */}
        <Card className="border-gray-200 shadow-lg">
          <CardHeader>
            <CardTitle className="text-center text-xl">
              Sign In to Your Account
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4" suppressHydrationWarning>
              <div>
                <Label htmlFor="email">Email Address</Label>
                <div className="relative mt-1">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="admin@purnimajewellers.com"
                    value={email}
                    onChange={(e: any) => setEmail(e.target.value)}
                    className="pl-10"
                    disabled={loading}
                    suppressHydrationWarning
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="password">Password</Label>
                <div className="relative mt-1">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e: any) =>
                      setPassword(e.target.value)
                    }
                    className="pl-10"
                    disabled={loading}
                    suppressHydrationWarning
                  />
                  <button
                    type="button"
                    onClick={() => SetShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                    disabled={loading}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* <div className="flex items-center justify-between">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    className="rounded border-gray-300 text-amber-600 focus:ring-amber-500"
                  />
                  <span className="ml-2 text-sm text-gray-600">
                    Remember me
                  </span>
                </label>
                <a
                  href="#"
                  className="text-sm text-amber-600 hover:text-amber-700"
                >
                  Forgot password?
                </a>
              </div> */}

              <Button
                type="submit"
                className="w-full bg-amber-600 hover:bg-amber-700 cursor-pointer"
                disabled={loading}
              >
                {loading ? "Signing in..." : "Sign In"}
              </Button>
            </form>

            {/* Demo Credentials */}
            {/* <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-xs font-medium text-blue-900 mb-2">
                Demo Credentials:
              </p>
              <p className="text-xs text-blue-700">
                Email: admin@purnimajeweller.com
              </p>
              <p className="text-xs text-blue-700">
                Password: PurnimaJeweller
              </p>
            </div> */}
          </CardContent>
        </Card>

        {/* Footer */}
        <div className=" mt-6 w-[600px]">
          <p className="text-sm text-gray-500">
            © 2026 Purnima Jeweller. <span className="text-amber-900 font-semibold">Powered by DhruvTech Innovations</span>
          </p>
        </div>
      </div>
    </div>
  );
}