import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  Award,
  BarChart3,
  Bell,
  BookOpen,
  CalendarDays,
  Check,
  ChevronRight,
  Clock3,
  Flame,
  Gamepad2,
  Home,
  LogOut,
  Menu,
  Mic2,
  Play,
  Settings,
  Sparkles,
  Star,
  Target,
  TrendingUp,
  Trophy,
  Volume2,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { BrandLogo } from "@/components/brand-logo";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard luyện phát âm | Nảy Lời Mầm Thanh" },
      { name: "description", content: "Theo dõi bài luyện, chuỗi ngày hoạt động và tiến bộ phát âm của bé trên Mầm Thanh." },
      { property: "og:title", content: "Hành trình luyện phát âm của bé" },
      { property: "og:description", content: "Bài luyện hôm nay, mục tiêu tuần và tiến bộ từng nhóm âm trong một dashboard trực quan." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: DashboardPage,
});

const weeklyActivity = [
  { day: "T2", value: 45, done: true },
  { day: "T3", value: 72, done: true },
  { day: "T4", value: 58, done: true },
  { day: "T5", value: 90, done: true },
  { day: "T6", value: 68, done: true },
  { day: "T7", value: 24, done: false },
  { day: "CN", value: 12, done: false },
];

const soundProgress = [
  { name: "Phụ âm L / N", score: 86, color: "bg-primary", lesson: "24 bài" },
  { name: "Phụ âm S / X", score: 72, color: "bg-coral", lesson: "18 bài" },
  { name: "Vần và âm cuối", score: 64, color: "bg-sun", lesson: "15 bài" },
  { name: "Thanh hỏi / ngã", score: 48, color: "bg-primary/60", lesson: "12 bài" },
];

const activities = [
  { icon: Mic2, title: "Luyện từ “lúa nếp”", detail: "Chính xác 9/10 lần", time: "Hôm nay, 09:30", color: "bg-primary-soft text-primary" },
  { icon: Gamepad2, title: "Hoàn thành Săn chữ S / X", detail: "Nhận thêm 15 sao", time: "Hôm qua, 19:15", color: "bg-sun-soft text-coral" },
  { icon: Trophy, title: "Đạt chuỗi 10 ngày", detail: "Một thói quen tuyệt vời", time: "03/12/2026", color: "bg-coral-soft text-coral" },
];

function DashboardPage() {
  const navigate = useNavigate();
  const { queryClient } = Route.useRouteContext();
  const [email, setEmail] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    void supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? ""));
  }, []);

  const handleSignOut = async () => {
    setSigningOut(true);
    await queryClient.cancelQueries();
    queryClient.clear();
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast.error("Chưa thể đăng xuất. Bạn thử lại nhé.");
      setSigningOut(false);
      return;
    }
    await navigate({ to: "/auth", replace: true });
  };

  const comingSoon = (feature: string) => toast.info(`${feature} sẽ được bổ sung ở bước tiếp theo.`);
  const displayName = (email.split("@")[0] ?? "") || "ba mẹ";

  const navigation = (
    <>
      <p className="mb-3 px-4 text-xs font-bold uppercase tracking-[0.18em] text-muted-foreground">Không gian học tập</p>
      <a href="#tong-quan" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 rounded-2xl bg-primary px-4 py-3 font-semibold text-primary-foreground shadow-soft">
        <Home className="h-5 w-5" /> Tổng quan
      </a>
      <a href="#bai-luyen" onClick={() => setMenuOpen(false)} className="mt-1 flex items-center gap-3 rounded-2xl px-4 py-3 font-medium text-muted-foreground transition hover:bg-primary-soft hover:text-primary">
        <BookOpen className="h-5 w-5" /> Bài luyện của bé
      </a>
      <a href="#tien-bo" onClick={() => setMenuOpen(false)} className="mt-1 flex items-center gap-3 rounded-2xl px-4 py-3 font-medium text-muted-foreground transition hover:bg-primary-soft hover:text-primary">
        <BarChart3 className="h-5 w-5" /> Tiến bộ
      </a>
      <button type="button" onClick={() => comingSoon("Kho trò chơi")} className="mt-1 flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left font-medium text-muted-foreground transition hover:bg-primary-soft hover:text-primary">
        <Gamepad2 className="h-5 w-5" /> Kho trò chơi
      </button>
      <div className="my-6 h-px bg-border" />
      <button type="button" onClick={() => comingSoon("Cài đặt tài khoản")} className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground">
        <Settings className="h-5 w-5" /> Cài đặt
      </button>
      <button type="button" onClick={handleSignOut} disabled={signingOut} className="mt-1 flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left font-medium text-muted-foreground transition hover:bg-coral-soft hover:text-coral disabled:opacity-60">
        <LogOut className="h-5 w-5" /> {signingOut ? "Đang đăng xuất..." : "Đăng xuất"}
      </button>
    </>
  );

  return (
    <div className="min-h-screen bg-secondary/70">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-border bg-card px-5 py-6 lg:flex">
        <BrandLogo className="px-2" />
        <nav className="mt-10 flex-1">{navigation}</nav>
        <div className="relative overflow-hidden rounded-3xl bg-sun-soft p-5">
          <Sparkles className="absolute -right-3 -top-3 h-16 w-16 text-sun/50" />
          <p className="relative font-display text-lg font-bold">Mẹo cho ba mẹ</p>
          <p className="relative mt-2 text-sm leading-relaxed text-muted-foreground">Hãy khen bé sau mỗi lần cố gắng, không chỉ khi bé đọc đúng.</p>
        </div>
      </aside>

      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button type="button" className="absolute inset-0 bg-foreground/30 backdrop-blur-sm" onClick={() => setMenuOpen(false)} aria-label="Đóng menu" />
          <aside className="absolute inset-y-0 left-0 w-80 max-w-[88vw] animate-in slide-in-from-left bg-card p-5 shadow-card">
            <div className="flex items-center justify-between">
              <BrandLogo />
              <button type="button" onClick={() => setMenuOpen(false)} className="rounded-xl p-2 hover:bg-muted" aria-label="Đóng menu"><X /></button>
            </div>
            <nav className="mt-8">{navigation}</nav>
          </aside>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 border-b border-border/60 bg-background/85 backdrop-blur-xl">
          <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-10">
            <div className="flex min-w-0 items-center gap-3">
              <button type="button" onClick={() => setMenuOpen(true)} className="rounded-xl border border-border bg-card p-2 lg:hidden" aria-label="Mở menu"><Menu /></button>
              <div className="min-w-0">
                <p className="truncate text-sm text-muted-foreground">Chào mừng trở lại, <span className="font-semibold text-foreground">{displayName}</span>!</p>
                <h1 className="truncate font-display text-xl font-bold sm:text-2xl">Hành trình của bé hôm nay</h1>
              </div>
            </div>
            <div className="flex items-center gap-2 sm:gap-3">
              <button type="button" onClick={() => comingSoon("Thông báo")} className="relative rounded-full border border-border bg-card p-2.5 text-muted-foreground transition hover:text-foreground" aria-label="Thông báo">
                <Bell className="h-5 w-5" />
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-coral" />
              </button>
              <span className="grid h-10 w-10 place-items-center rounded-full bg-primary-soft font-display font-bold text-primary sm:h-11 sm:w-11">
                {displayName.charAt(0).toUpperCase()}
              </span>
            </div>
          </div>
        </header>

        <main id="tong-quan" className="mx-auto max-w-[1440px] scroll-mt-24 px-4 py-7 sm:px-6 lg:px-10 lg:py-9">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-display text-2xl font-bold">Một ngày thật vui để luyện nói!</p>
              <p className="mt-1 text-sm text-muted-foreground">Chỉ 15 phút tập trung cũng giúp bé tiến bộ mỗi ngày.</p>
            </div>
            <span className="rounded-full border border-border bg-card px-3 py-1.5 text-xs font-semibold text-muted-foreground">Dữ liệu minh họa</span>
          </div>

          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Tổng quan hoạt động">
            {[
              { icon: Flame, value: "12 ngày", label: "Chuỗi luyện tập", note: "Kỷ lục mới!", style: "bg-coral-soft text-coral" },
              { icon: Target, value: "86%", label: "Độ chính xác", note: "+8% tuần này", style: "bg-primary-soft text-primary" },
              { icon: BookOpen, value: "24 bài", label: "Đã hoàn thành", note: "6 bài trong tuần", style: "bg-sun-soft text-coral" },
              { icon: Star, value: "240 sao", label: "Thành tích của bé", note: "+35 sao hôm nay", style: "bg-primary-soft text-primary" },
            ].map((item) => (
              <article key={item.label} className="group rounded-3xl border border-border/70 bg-card p-5 shadow-card transition hover:-translate-y-1">
                <div className="flex items-start justify-between">
                  <span className={cn("grid h-11 w-11 place-items-center rounded-2xl", item.style)}><item.icon className="h-5 w-5" /></span>
                  <span className="text-xs font-semibold text-primary">{item.note}</span>
                </div>
                <p className="mt-5 font-display text-3xl font-extrabold">{item.value}</p>
                <p className="mt-1 text-sm text-muted-foreground">{item.label}</p>
              </article>
            ))}
          </section>

          <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.65fr)_minmax(300px,0.85fr)]">
            <div className="space-y-6">
              <section id="bai-luyen" className="relative scroll-mt-28 overflow-hidden rounded-[2rem] bg-primary p-6 text-primary-foreground shadow-soft sm:p-8">
                <div className="absolute -right-16 -top-24 h-72 w-72 rounded-full border-[35px] border-primary-foreground/10" />
                <div className="absolute bottom-0 right-24 h-24 w-24 rounded-full bg-sun/25 blur-xl" />
                <div className="relative flex h-full flex-col justify-between gap-8 sm:flex-row sm:items-center">
                  <div className="max-w-lg">
                    <span className="inline-flex items-center gap-2 rounded-full bg-primary-foreground/15 px-3 py-1.5 text-xs font-semibold">
                      <Sparkles className="h-3.5 w-3.5" /> BÀI LUYỆN HÔM NAY
                    </span>
                    <h2 className="mt-4 text-3xl font-extrabold sm:text-4xl">Phân biệt âm L và N</h2>
                    <p className="mt-3 leading-relaxed text-primary-foreground/80">Bé sẽ luyện với những từ quen thuộc như “lúa nếp”, “con lợn” và “nón lá”.</p>
                    <div className="mt-5 flex flex-wrap gap-4 text-sm font-medium text-primary-foreground/85">
                      <span className="flex items-center gap-1.5"><Clock3 className="h-4 w-4" /> 10 phút</span>
                      <span className="flex items-center gap-1.5"><Volume2 className="h-4 w-4" /> 8 từ luyện</span>
                      <span className="flex items-center gap-1.5"><Star className="h-4 w-4" /> Tối đa 30 sao</span>
                    </div>
                    <button type="button" onClick={() => comingSoon("Bài luyện tương tác")} className="mt-7 inline-flex items-center gap-2 rounded-full bg-card px-6 py-3.5 font-semibold text-primary shadow-card transition hover:-translate-y-0.5">
                      <Play className="h-4 w-4 fill-current" /> Bắt đầu luyện
                    </button>
                  </div>
                  <div className="relative mx-auto grid h-36 w-36 shrink-0 place-items-center sm:h-44 sm:w-44">
                    <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 120 120" aria-hidden="true">
                      <circle cx="60" cy="60" r="52" fill="none" stroke="currentColor" strokeWidth="8" className="text-primary-foreground/15" />
                      <circle cx="60" cy="60" r="52" fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round" strokeDasharray="326.7" strokeDashoffset="98" className="text-sun" />
                    </svg>
                    <div className="text-center">
                      <p className="font-display text-4xl font-extrabold">7/10</p>
                      <p className="text-xs text-primary-foreground/70">bài trong tuần</p>
                    </div>
                  </div>
                </div>
              </section>

              <section className="rounded-[2rem] border border-border/70 bg-card p-6 shadow-card sm:p-7">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h2 className="text-2xl font-bold">Hoạt động trong tuần</h2>
                    <p className="mt-1 text-sm text-muted-foreground">Số phút luyện mỗi ngày</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1.5 text-xs font-semibold text-primary"><TrendingUp className="h-3.5 w-3.5" /> Tăng 18%</span>
                </div>
                <div className="mt-8 grid h-48 grid-cols-7 items-end gap-3 sm:gap-5">
                  {weeklyActivity.map((item) => (
                    <div key={item.day} className="flex h-full flex-col items-center justify-end gap-3">
                      <div className="relative flex h-full w-full items-end justify-center">
                        <div
                          className={cn("w-full max-w-9 rounded-t-xl transition-all hover:opacity-80", item.done ? "bg-primary" : "bg-primary-soft")}
                          style={{ height: `${Math.max(item.value, 12)}%` }}
                          title={`${item.day}: ${item.value} phút`}
                        >
                          {item.day === "T5" && <span className="absolute -top-7 left-1/2 -translate-x-1/2 text-xs font-bold text-primary">18p</span>}
                        </div>
                      </div>
                      <span className={cn("text-xs font-semibold", item.done ? "text-foreground" : "text-muted-foreground")}>{item.day}</span>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            <div className="space-y-6">
              <section className="rounded-[2rem] border border-border/70 bg-card p-6 shadow-card">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold">Mục tiêu tuần</h2>
                  <span className="grid h-10 w-10 place-items-center rounded-2xl bg-sun-soft text-coral"><Target className="h-5 w-5" /></span>
                </div>
                <div className="mt-6 flex items-center gap-5">
                  <div className="relative grid h-24 w-24 shrink-0 place-items-center">
                    <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 100 100" aria-hidden="true">
                      <circle cx="50" cy="50" r="43" fill="none" stroke="currentColor" strokeWidth="8" className="text-muted" />
                      <circle cx="50" cy="50" r="43" fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round" strokeDasharray="270" strokeDashoffset="54" className="text-coral" />
                    </svg>
                    <span className="font-display text-2xl font-extrabold">80%</span>
                  </div>
                  <div>
                    <p className="font-display text-xl font-bold">4 / 5 buổi</p>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">Thêm 1 buổi nữa để đạt mục tiêu!</p>
                  </div>
                </div>
                <div className="mt-6 flex justify-between gap-2">
                  {["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((day, index) => (
                    <div key={day} className="text-center">
                      <span className={cn("grid h-8 w-8 place-items-center rounded-full text-xs font-bold", index < 4 ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}>
                        {index < 4 ? <Check className="h-4 w-4" /> : day}
                      </span>
                      {index < 4 && <p className="mt-1.5 text-[10px] text-muted-foreground">{day}</p>}
                    </div>
                  ))}
                </div>
              </section>

              <section className="rounded-[2rem] bg-sun-soft p-6 shadow-card">
                <div className="flex items-center gap-3">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-card text-coral shadow-card"><Award className="h-6 w-6" /></span>
                  <div>
                    <h2 className="text-xl font-bold">Huy hiệu mới nhất</h2>
                    <p className="text-sm text-muted-foreground">Ngôi sao chăm chỉ</p>
                  </div>
                </div>
                <div className="mt-5 flex items-center justify-between rounded-2xl bg-card/70 p-4">
                  <div className="flex items-center gap-3">
                    <Trophy className="h-9 w-9 fill-sun text-coral" />
                    <div><p className="font-display font-bold">Chuỗi 10 ngày</p><p className="text-xs text-muted-foreground">Mở khóa 03/12</p></div>
                  </div>
                  <ChevronRight className="h-5 w-5 text-muted-foreground" />
                </div>
              </section>
            </div>
          </div>

          <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
            <section id="tien-bo" className="scroll-mt-28 rounded-[2rem] border border-border/70 bg-card p-6 shadow-card sm:p-7">
              <div className="flex items-center justify-between">
                <div><h2 className="text-2xl font-bold">Tiến bộ từng nhóm âm</h2><p className="mt-1 text-sm text-muted-foreground">Điểm chính xác trung bình</p></div>
                <BarChart3 className="h-6 w-6 text-primary" />
              </div>
              <div className="mt-7 space-y-6">
                {soundProgress.map((item) => (
                  <div key={item.name}>
                    <div className="mb-2 flex items-center justify-between gap-4 text-sm">
                      <span className="font-semibold">{item.name} <span className="ml-1 font-normal text-muted-foreground">· {item.lesson}</span></span>
                      <span className="font-display text-lg font-bold">{item.score}%</span>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-muted">
                      <div className={cn("h-full rounded-full", item.color)} style={{ width: `${item.score}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-[2rem] border border-border/70 bg-card p-6 shadow-card sm:p-7">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold">Gần đây</h2>
                <CalendarDays className="h-6 w-6 text-coral" />
              </div>
              <div className="mt-5 divide-y divide-border">
                {activities.map((activity) => (
                  <div key={activity.title} className="flex items-center gap-3 py-4 first:pt-1 last:pb-0">
                    <span className={cn("grid h-11 w-11 shrink-0 place-items-center rounded-2xl", activity.color)}><activity.icon className="h-5 w-5" /></span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{activity.title}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">{activity.detail} · {activity.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <section className="relative mt-6 overflow-hidden rounded-[2rem] bg-coral px-6 py-7 text-coral-foreground shadow-soft sm:px-8">
            <Star className="absolute -right-5 -top-7 h-32 w-32 fill-sun/30 text-sun/30" />
            <div className="relative flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-2xl font-extrabold">Bé đã sẵn sàng cho thử thách mới?</h2>
                <p className="mt-1 text-coral-foreground/85">Khám phá trò chơi “Săn chữ” và nhận thêm sao thưởng.</p>
              </div>
              <button type="button" onClick={() => comingSoon("Trò chơi Săn chữ")} className="inline-flex shrink-0 items-center gap-2 rounded-full bg-card px-6 py-3 font-semibold text-coral transition hover:-translate-y-0.5">
                Chơi ngay <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
