import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Heart,
  LockKeyhole,
  Mail,
  MailCheck,
  Mic2,
  ShieldCheck,
  Sparkles,
  Star,
} from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

import { BrandLogo } from "@/components/brand-logo";
import { lovable } from "@/integrations/lovable";
import { supabase } from "@/integrations/supabase/client";
import heroChild from "@/assets/hero-child.png";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Đăng nhập hoặc đăng ký | Nảy Lời Mầm Thanh" },
      { name: "description", content: "Đăng nhập để theo dõi hành trình luyện phát âm tiếng Việt và tiến bộ của bé mỗi ngày." },
      { property: "og:title", content: "Chào mừng bạn đến với Mầm Thanh" },
      { property: "og:description", content: "Tạo tài khoản để bắt đầu hành trình nói tròn vành rõ chữ cùng bé." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AuthPage,
});

type Mode = "login" | "register" | "forgot";
type SocialProvider = "google" | "lovable";

function GoogleIcon() {
  return (
    <svg aria-hidden="true" className="h-[18px] w-[18px] shrink-0" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
      <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
      <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
    </svg>
  );
}

function friendlyAuthError(message: string) {
  const normalized = message.toLowerCase();
  if (normalized.includes("invalid login")) return "Email hoặc mật khẩu chưa đúng. Bạn kiểm tra lại nhé.";
  if (normalized.includes("already registered")) return "Email này đã có tài khoản. Hãy chuyển sang đăng nhập.";
  if (normalized.includes("email not confirmed")) return "Bạn cần mở email và xác nhận tài khoản trước khi đăng nhập.";
  if (normalized.includes("password")) return "Mật khẩu chưa đáp ứng yêu cầu. Hãy dùng ít nhất 8 ký tự.";
  return "Chưa thể hoàn tất lúc này. Vui lòng thử lại sau ít phút.";
}

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [socialLoading, setSocialLoading] = useState<SocialProvider | null>(null);
  const [error, setError] = useState("");
  const [completed, setCompleted] = useState<"signup" | "forgot" | null>(null);
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    let active = true;
    void supabase.auth.getUser().then(({ data }) => {
      if (!active) return;
      if (data.user) {
        setSignedIn(true);
        void navigate({ to: "/dashboard", replace: true });
      }
    });
    return () => {
      active = false;
    };
  }, [navigate]);

  const changeMode = (nextMode: Mode) => {
    setMode(nextMode);
    setError("");
    setCompleted(null);
    setPassword("");
    setConfirmPassword("");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (!email.includes("@")) {
      setError("Bạn hãy nhập một địa chỉ email hợp lệ.");
      return;
    }
    if (mode !== "forgot" && password.length < 8) {
      setError("Mật khẩu cần có ít nhất 8 ký tự.");
      return;
    }
    if (mode === "register" && password !== confirmPassword) {
      setError("Hai mật khẩu chưa giống nhau.");
      return;
    }

    setLoading(true);
    try {
      if (mode === "login") {
        const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
        if (signInError) {
          setError(friendlyAuthError(signInError.message));
          return;
        }
        await navigate({ to: "/dashboard" });
        return;
      }

      const basePath = import.meta.env.BASE_URL === "/" ? "" : import.meta.env.BASE_URL.replace(/\/$/, "");
      if (mode === "register") {
        const { error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${window.location.origin}${basePath}/auth` },
        });
        if (signUpError) {
          setError(friendlyAuthError(signUpError.message));
          return;
        }
        setCompleted("signup");
        return;
      }

      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}${basePath}/reset-password`,
      });
      if (resetError) {
        setError(friendlyAuthError(resetError.message));
        return;
      }
      setCompleted("forgot");
    } finally {
      setLoading(false);
    }
  };

  const handleSocial = async (provider: SocialProvider) => {
    setError("");
    setSocialLoading(provider);
    try {
      const basePath = import.meta.env.BASE_URL === "/" ? "" : import.meta.env.BASE_URL.replace(/\/$/, "");
      const result = await lovable.auth.signInWithOAuth(provider, {
        redirect_uri: `${window.location.origin}${basePath}/auth`,
      });
      if (result.error) {
        setError("Chưa thể đăng nhập bằng phương thức này. Bạn thử lại hoặc dùng email nhé.");
        return;
      }
      if (!result.redirected) await navigate({ to: "/dashboard" });
    } finally {
      setSocialLoading(null);
    }
  };

  const isLogin = mode === "login";
  const isForgot = mode === "forgot";
  const title = isForgot ? "Lấy lại mật khẩu" : isLogin ? "Chào mừng trở lại!" : "Tạo tài khoản cho ba mẹ";
  const subtitle = isForgot
    ? "Nhập email để nhận liên kết đặt lại mật khẩu."
    : isLogin
      ? "Tiếp tục đồng hành cùng bé trên hành trình nói hay."
      : "Bắt đầu hành trình nói tròn vành rõ chữ cùng bé.";

  return (
    <main className="relative min-h-screen overflow-hidden bg-secondary px-4 py-5 sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute -left-24 top-1/3 h-72 w-72 rounded-full bg-primary-soft blur-3xl" />
      <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-sun-soft blur-3xl" />

      <div className="relative mx-auto flex max-w-7xl items-center justify-between">
        <BrandLogo className="shrink-0" />
        <div className="flex items-center gap-1 sm:gap-2">
          {signedIn && (
            <Link to="/dashboard" className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground transition hover:-translate-y-0.5 sm:px-4">
              Vào Dashboard <ArrowRight className="h-4 w-4" />
            </Link>
          )}
          <Link to="/" className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-3 py-2 text-sm font-semibold text-muted-foreground transition hover:bg-card hover:text-foreground sm:px-4">
            <ArrowLeft className="h-4 w-4" /> Trang chủ
          </Link>
        </div>
      </div>

      <div className="relative mx-auto grid max-w-6xl items-stretch gap-6 py-8 lg:grid-cols-[1.02fr_0.98fr] lg:py-12">
        <section className="relative hidden min-h-[680px] overflow-hidden rounded-[2.25rem] bg-primary p-10 text-primary-foreground shadow-soft lg:flex lg:flex-col">
          <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full border-[40px] border-primary-foreground/10" />
          <div className="absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-sun/20 blur-2xl" />
          <div className="relative">
            <span className="inline-flex items-center gap-2 rounded-full bg-primary-foreground/15 px-4 py-2 text-sm font-semibold">
              <Sparkles className="h-4 w-4" /> Mỗi ngày một chữ hay
            </span>
            <h1 className="mt-8 max-w-lg text-5xl font-extrabold leading-[1.08]">
              Lưu giữ từng bước bé nói hay hơn.
            </h1>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-primary-foreground/85">
              Bài luyện ngắn, trò chơi vui và báo cáo dễ hiểu giúp ba mẹ luôn biết bé đang tiến bộ thế nào.
            </p>
          </div>

          <div className="relative mt-10 grid grid-cols-3 gap-3">
            {[
              ["5 phút", "kiểm tra nhanh"],
              ["15 phút", "luyện mỗi ngày"],
              ["100%", "niềm vui cùng bé"],
            ].map(([value, label]) => (
              <div key={label} className="rounded-2xl bg-primary-foreground/10 p-4">
                <p className="font-display text-2xl font-bold">{value}</p>
                <p className="mt-1 text-xs text-primary-foreground/75">{label}</p>
              </div>
            ))}
          </div>

          <div className="relative mt-auto flex items-end justify-between gap-4 pt-8">
            <div className="relative z-10 max-w-[250px] rounded-3xl bg-card p-5 text-card-foreground shadow-card">
              <div className="flex gap-1 text-sun">
                {Array.from({ length: 5 }).map((_, index) => (
                  <Star key={index} className="h-4 w-4 fill-current" />
                ))}
              </div>
              <p className="mt-3 font-display text-xl font-bold leading-snug">“Bé thích luyện, ba mẹ dễ theo dõi.”</p>
              <div className="mt-4 flex items-center gap-2 text-sm font-semibold text-primary">
                <ShieldCheck className="h-4 w-4" /> An toàn và riêng tư
              </div>
            </div>
            <img src={heroChild} alt="Bé vui vẻ luyện phát âm" className="-mb-14 -mr-12 w-64 object-contain" />
          </div>
        </section>

        <section className="flex items-center rounded-[2.25rem] border border-border/70 bg-card p-5 shadow-card sm:p-8 lg:p-10">
          <div className="mx-auto w-full max-w-md">
            {completed ? (
              <div className="animate-in fade-in slide-in-from-bottom-3 text-center duration-500">
                <span className="mx-auto grid h-20 w-20 place-items-center rounded-3xl bg-primary-soft text-primary">
                  <MailCheck className="h-10 w-10" />
                </span>
                <h2 className="mt-7 text-3xl font-extrabold">Kiểm tra hộp thư nhé!</h2>
                <p className="mt-4 leading-relaxed text-muted-foreground">
                  {completed === "signup"
                    ? `Mầm Thanh đã gửi liên kết xác nhận đến ${email}. Mở liên kết đó rồi quay lại đăng nhập.`
                    : `Nếu email ${email} đã có tài khoản, bạn sẽ nhận được hướng dẫn đặt lại mật khẩu trong ít phút.`}
                </p>
                <button
                  type="button"
                  onClick={() => changeMode("login")}
                  className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 font-semibold text-primary-foreground shadow-soft transition hover:-translate-y-0.5"
                >
                  Quay lại đăng nhập <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <>
                {!isForgot && (
                  <div className="grid grid-cols-2 rounded-full bg-muted p-1.5" aria-label="Chọn đăng nhập hoặc đăng ký">
                    <button
                      type="button"
                      onClick={() => changeMode("login")}
                      className={`rounded-full px-4 py-2.5 text-sm font-semibold transition ${isLogin ? "bg-card text-foreground shadow-card" : "text-muted-foreground"}`}
                      aria-pressed={isLogin}
                    >
                      Đăng nhập
                    </button>
                    <button
                      type="button"
                      onClick={() => changeMode("register")}
                      className={`rounded-full px-4 py-2.5 text-sm font-semibold transition ${!isLogin ? "bg-card text-foreground shadow-card" : "text-muted-foreground"}`}
                      aria-pressed={!isLogin}
                    >
                      Đăng ký
                    </button>
                  </div>
                )}

                <div className="mt-8">
                  {isForgot && (
                    <button type="button" onClick={() => changeMode("login")} className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">
                      <ArrowLeft className="h-4 w-4" /> Quay lại đăng nhập
                    </button>
                  )}
                  <h2 className="text-3xl font-extrabold sm:text-4xl">{title}</h2>
                  <p className="mt-3 leading-relaxed text-muted-foreground">{subtitle}</p>
                </div>

                <form onSubmit={handleSubmit} className="mt-7 space-y-5" noValidate>
                  <label className="block">
                    <span className="mb-2 block text-sm font-semibold">Email</span>
                    <span className="relative block">
                      <Mail className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                      <input
                        type="email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        placeholder="ban@example.com"
                        autoComplete="email"
                        className="h-13 w-full rounded-2xl border border-input bg-background py-3.5 pl-12 pr-4 outline-none transition placeholder:text-muted-foreground/70 focus:border-primary focus:ring-4 focus:ring-primary/10"
                        required
                      />
                    </span>
                  </label>

                  {!isForgot && (
                    <label className="block">
                      <span className="mb-2 block text-sm font-semibold">Mật khẩu</span>
                      <span className="relative block">
                        <LockKeyhole className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                        <input
                          type={showPassword ? "text" : "password"}
                          value={password}
                          onChange={(event) => setPassword(event.target.value)}
                          placeholder="Ít nhất 8 ký tự"
                          autoComplete={isLogin ? "current-password" : "new-password"}
                          className="w-full rounded-2xl border border-input bg-background py-3.5 pl-12 pr-12 outline-none transition placeholder:text-muted-foreground/70 focus:border-primary focus:ring-4 focus:ring-primary/10"
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((visible) => !visible)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-xl p-2 text-muted-foreground transition hover:bg-muted hover:text-foreground"
                          aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                        >
                          {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                        </button>
                      </span>
                    </label>
                  )}

                  {mode === "register" && (
                    <label className="block">
                      <span className="mb-2 block text-sm font-semibold">Nhập lại mật khẩu</span>
                      <span className="relative block">
                        <LockKeyhole className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                        <input
                          type={showPassword ? "text" : "password"}
                          value={confirmPassword}
                          onChange={(event) => setConfirmPassword(event.target.value)}
                          placeholder="Nhập lại mật khẩu ở trên"
                          autoComplete="new-password"
                          className="w-full rounded-2xl border border-input bg-background py-3.5 pl-12 pr-4 outline-none transition placeholder:text-muted-foreground/70 focus:border-primary focus:ring-4 focus:ring-primary/10"
                          required
                        />
                      </span>
                    </label>
                  )}

                  {isLogin && (
                    <div className="flex justify-end">
                      <button type="button" onClick={() => changeMode("forgot")} className="text-sm font-semibold text-primary hover:underline">
                        Quên mật khẩu?
                      </button>
                    </div>
                  )}

                  {error && (
                    <p role="alert" className="rounded-2xl bg-destructive/10 px-4 py-3 text-sm font-medium leading-relaxed text-destructive">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={loading || socialLoading !== null}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-coral px-6 py-4 font-semibold text-coral-foreground shadow-soft transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {loading ? "Đang xử lý..." : isForgot ? "Gửi liên kết" : isLogin ? "Đăng nhập" : "Tạo tài khoản"}
                    {!loading && <ArrowRight className="h-4 w-4" />}
                  </button>
                </form>

                {!isForgot && (
                  <>
                    <div className="my-6 flex items-center gap-4 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      <span className="h-px flex-1 bg-border" /> hoặc tiếp tục với <span className="h-px flex-1 bg-border" />
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <button
                        type="button"
                        onClick={() => handleSocial("google")}
                        disabled={loading || socialLoading !== null}
                        className="inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full border border-google-border bg-google px-3 py-3 text-sm font-medium text-google-foreground transition hover:-translate-y-0.5 disabled:opacity-60"
                      >
                        <GoogleIcon /> {socialLoading === "google" ? "Đang mở..." : "Tiếp tục với Google"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSocial("lovable")}
                        disabled={loading || socialLoading !== null}
                        className="inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full border border-border bg-card px-3 py-3 text-sm font-semibold transition hover:-translate-y-0.5 hover:bg-muted disabled:opacity-60"
                      >
                        <Heart className="h-[18px] w-[18px] fill-coral text-coral" /> {socialLoading === "lovable" ? "Đang mở..." : "Tiếp tục với Lovable"}
                      </button>
                    </div>
                  </>
                )}

                <div className="mt-7 flex items-start justify-center gap-2 text-center text-xs leading-relaxed text-muted-foreground">
                  <Mic2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <p>
                    Bằng việc tiếp tục, bạn đồng hành cùng Mầm Thanh vì một môi trường học tập <span className="font-semibold text-foreground">an toàn và tích cực cho trẻ.</span>
                  </p>
                </div>
                {isLogin && (
                  <p className="mt-5 flex items-center justify-center gap-1.5 text-center text-sm text-muted-foreground">
                    <Check className="h-4 w-4 text-primary" /> Chưa có tài khoản? Chọn “Đăng ký” ở phía trên.
                  </p>
                )}
              </>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
