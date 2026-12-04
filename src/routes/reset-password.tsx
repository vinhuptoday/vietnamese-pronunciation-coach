import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, CheckCircle2, Eye, EyeOff, KeyRound, LockKeyhole } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { BrandLogo } from "@/components/brand-logo";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Đặt lại mật khẩu | Nảy Lời Mầm Thanh" },
      { name: "description", content: "Tạo mật khẩu mới để tiếp tục hành trình luyện phát âm cùng bé trên Mầm Thanh." },
      { property: "og:title", content: "Đặt lại mật khẩu Mầm Thanh" },
      { property: "og:description", content: "Hoàn tất đặt lại mật khẩu để truy cập tài khoản của bạn." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [checking, setChecking] = useState(true);
  const [validLink, setValidLink] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    setValidLink(hash.get("type") === "recovery");
    setChecking(false);
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    if (password.length < 8) {
      setError("Mật khẩu mới cần có ít nhất 8 ký tự.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Hai mật khẩu chưa giống nhau.");
      return;
    }

    setLoading(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (updateError) {
      setError("Liên kết có thể đã hết hạn. Hãy gửi lại email đặt lại mật khẩu.");
      return;
    }
    setDone(true);
    toast.success("Mật khẩu mới đã được lưu.");
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-secondary px-4 py-10">
      <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-primary-soft blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-coral-soft blur-3xl" />
      <div className="relative w-full max-w-md">
        <div className="mb-8 flex justify-center"><BrandLogo /></div>
        <section className="rounded-[2rem] border border-border/70 bg-card p-6 text-center shadow-card sm:p-9">
          {checking ? (
            <p className="py-16 text-muted-foreground">Đang kiểm tra liên kết...</p>
          ) : done ? (
            <div className="animate-in fade-in slide-in-from-bottom-3 py-4">
              <span className="mx-auto grid h-20 w-20 place-items-center rounded-3xl bg-primary-soft text-primary">
                <CheckCircle2 className="h-10 w-10" />
              </span>
              <h1 className="mt-6 text-3xl font-extrabold">Mật khẩu đã được đổi!</h1>
              <p className="mt-3 leading-relaxed text-muted-foreground">Bạn có thể dùng mật khẩu mới để tiếp tục hành trình cùng bé.</p>
              <button
                type="button"
                onClick={() => void navigate({ to: "/dashboard" })}
                className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 font-semibold text-primary-foreground"
              >
                Đến dashboard <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          ) : validLink ? (
            <>
              <span className="mx-auto grid h-16 w-16 place-items-center rounded-3xl bg-sun-soft text-coral">
                <KeyRound className="h-8 w-8" />
              </span>
              <h1 className="mt-6 text-3xl font-extrabold">Tạo mật khẩu mới</h1>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">Chọn mật khẩu dễ nhớ với bạn nhưng khó đoán với người khác.</p>
              <form onSubmit={handleSubmit} className="mt-7 space-y-5 text-left" noValidate>
                <label className="block">
                  <span className="mb-2 block text-sm font-semibold">Mật khẩu mới</span>
                  <span className="relative block">
                    <LockKeyhole className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder="Ít nhất 8 ký tự"
                      autoComplete="new-password"
                      className="w-full rounded-2xl border border-input bg-background py-3.5 pl-12 pr-12 outline-none focus:border-primary focus:ring-4 focus:ring-primary/10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((visible) => !visible)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-xl p-2 text-muted-foreground hover:bg-muted"
                      aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                    >
                      {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </span>
                </label>
                <label className="block">
                  <span className="mb-2 block text-sm font-semibold">Nhập lại mật khẩu mới</span>
                  <span className="relative block">
                    <LockKeyhole className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                    <input
                      type={showPassword ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(event) => setConfirmPassword(event.target.value)}
                      placeholder="Nhập lại mật khẩu"
                      autoComplete="new-password"
                      className="w-full rounded-2xl border border-input bg-background py-3.5 pl-12 pr-4 outline-none focus:border-primary focus:ring-4 focus:ring-primary/10"
                    />
                  </span>
                </label>
                {error && <p role="alert" className="rounded-2xl bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</p>}
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-coral px-6 py-3.5 font-semibold text-coral-foreground shadow-soft disabled:opacity-60"
                >
                  {loading ? "Đang lưu..." : "Lưu mật khẩu mới"} {!loading && <ArrowRight className="h-4 w-4" />}
                </button>
              </form>
            </>
          ) : (
            <div className="py-4">
              <span className="mx-auto grid h-20 w-20 place-items-center rounded-3xl bg-coral-soft text-coral">
                <KeyRound className="h-10 w-10" />
              </span>
              <h1 className="mt-6 text-3xl font-extrabold">Liên kết chưa hợp lệ</h1>
              <p className="mt-3 leading-relaxed text-muted-foreground">Liên kết đặt lại mật khẩu không đúng hoặc đã hết hạn. Bạn hãy yêu cầu một liên kết mới.</p>
              <Link to="/auth" className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 font-semibold text-primary-foreground">
                Gửi liên kết mới <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          )}
        </section>
        <Link to="/" className="mt-6 flex items-center justify-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Về trang chủ
        </Link>
      </div>
    </main>
  );
}
