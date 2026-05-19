import { useState, useMemo, useRef, useEffect } from "react";
import {
  BookOpen,
  GraduationCap,
  Shield,
  Users,
  Upload,
  FileText,
  BarChart3,
  ClipboardList,
  Calendar,
  LogOut,
  ChevronRight,
  CheckCircle2,
  XCircle,
  Trophy,
  LayoutDashboard,
  Plus,
  Trash2,
  ArrowLeft,
  Sparkles,
  Target,
  Clock,
} from "lucide-react";

const BRANCHES = ["ECE", "CSE", "EEE", "MECH", "CIVIL"];
const GENDERS = ["Male", "Female", "Other"];
const ADMIN_PASSWORD = "Admin@123";

const uid = () => Math.random().toString(36).slice(2, 11);

/* ─── Shared UI ─── */

function Logo({ size = "md" }) {
  const sizes = { sm: "text-lg", md: "text-2xl", lg: "text-4xl" };
  return (
    <div className={`font-display font-bold ${sizes[size]}`}>
      <span className="text-gold">L</span>
      <span className="text-white">&</span>
      <span className="text-gold">T</span>
      <span className="text-white/90 ml-1">Solutions</span>
    </div>
  );
}

function Btn({ children, variant = "gold", className = "", ...props }) {
  const variants = {
    gold: "bg-gold text-navy hover:bg-gold-light font-semibold",
    outline:
      "border border-gold/50 text-gold hover:bg-gold/10 font-medium",
    ghost: "text-white/70 hover:text-white hover:bg-white/5",
    danger: "bg-red-600/80 text-white hover:bg-red-600",
  };
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

function Input({ label, error, className = "", ...props }) {
  return (
    <label className="block space-y-1.5">
      {label && (
        <span className="text-xs font-medium uppercase tracking-wider text-white/60">
          {label}
        </span>
      )}
      <input
        className={`w-full rounded-lg border border-white/10 bg-navy-light px-4 py-2.5 text-sm text-white placeholder:text-white/30 outline-none transition focus:border-gold/60 focus:ring-2 focus:ring-gold/20 ${error ? "border-red-500/50" : ""} ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-red-400">{error}</p>}
    </label>
  );
}

function Select({ label, error, options, ...props }) {
  return (
    <label className="block space-y-1.5">
      {label && (
        <span className="text-xs font-medium uppercase tracking-wider text-white/60">
          {label}
        </span>
      )}
      <select
        className={`w-full rounded-lg border border-white/10 bg-navy-light px-4 py-2.5 text-sm text-white outline-none transition focus:border-gold/60 focus:ring-2 focus:ring-gold/20 ${error ? "border-red-500/50" : ""}`}
        {...props}
      >
        {options.map((o) => (
          <option key={o} value={o} className="bg-navy-light">
            {o}
          </option>
        ))}
      </select>
      {error && <p className="text-xs text-red-400">{error}</p>}
    </label>
  );
}

function Card({ children, className = "" }) {
  return (
    <div
      className={`rounded-xl border border-white/8 bg-navy-light/80 p-6 backdrop-blur-sm ${className}`}
    >
      {children}
    </div>
  );
}

function StatCard({ icon: Icon, label, value, sub }) {
  return (
    <Card className="flex items-start gap-4">
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-gold/15 text-gold">
        <Icon size={22} />
      </div>
      <div>
        <p className="text-xs uppercase tracking-wider text-white/50">{label}</p>
        <p className="font-display text-3xl font-bold text-white">{value}</p>
        {sub && <p className="mt-1 text-xs text-white/40">{sub}</p>}
      </div>
    </Card>
  );
}

function BarChart({ data, valueSuffix = "" }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <div className="space-y-4">
      {data.map((d) => (
        <div key={d.label}>
          <div className="mb-1 flex justify-between text-sm">
            <span className="text-white/70">{d.label}</span>
            <span className="text-gold">
              {d.value}
              {valueSuffix}
            </span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-white/5">
            <div
              className="h-full rounded-full bg-gold transition-all duration-500"
              style={{ width: `${(d.value / max) * 100}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      onClick={onClose}
    >
      <Card
        className="max-h-[90vh] w-full max-w-3xl overflow-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-display text-xl font-bold text-white">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-2 py-1 text-white/50 hover:bg-white/10 hover:text-white"
          >
            ✕
          </button>
        </div>
        {children}
      </Card>
    </div>
  );
}

const chapterLabel = (m) => m.chapterName || m.title || "Untitled";
const chapterNum = (m) => Number(m.chapterNo) || 0;

function sortByChapterNo(items) {
  return [...items].sort((a, b) => chapterNum(a) - chapterNum(b));
}

function DocumentPanel({ material }) {
  const isPdf =
    material.fileType?.includes("pdf") ||
    material.fileName?.toLowerCase().endsWith(".pdf");
  const isImage = material.fileType?.startsWith("image/");

  return (
    <Card className="overflow-hidden">
      <div className="border-b border-white/10 pb-4 mb-4">
        <p className="text-xs uppercase tracking-wider text-gold">
          Chapter {chapterNum(material) || "—"}
        </p>
        <h3 className="font-display text-xl font-bold text-white mt-1">
          {chapterLabel(material)}
        </h3>
        <p className="text-sm text-white/50 mt-1">
          {material.subject} · {material.branch}
        </p>
      </div>
      {material.fileData ? (
        <div className="min-h-[50vh]">
          {isPdf ? (
            <iframe
              src={material.fileData}
              title={chapterLabel(material)}
              className="h-[70vh] w-full rounded-lg border border-white/10 bg-white"
            />
          ) : isImage ? (
            <img
              src={material.fileData}
              alt={chapterLabel(material)}
              className="mx-auto max-h-[70vh] w-full rounded-lg object-contain"
            />
          ) : material.textContent ? (
            <pre className="max-h-[70vh] overflow-auto rounded-lg border border-white/10 bg-navy p-4 text-sm text-white/80 whitespace-pre-wrap">
              {material.textContent}
            </pre>
          ) : (
            <iframe
              src={material.fileData}
              title={chapterLabel(material)}
              className="h-[70vh] w-full rounded-lg border border-white/10 bg-white"
            />
          )}
        </div>
      ) : (
        <p className="py-12 text-center text-white/50">
          No document content available.
        </p>
      )}
    </Card>
  );
}

function LoginForm({
  students,
  onLoginStudent,
  onLoginAdmin,
  onSignup,
  compact = false,
}) {
  const [tab, setTab] = useState("student");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    if (tab === "admin") {
      if (password === ADMIN_PASSWORD) onLoginAdmin();
      else setError("Invalid admin credentials. Default: Admin@123");
      return;
    }
    const student = students.find(
      (s) =>
        s.email.toLowerCase() === email.toLowerCase() && s.password === password
    );
    if (student) onLoginStudent(student);
    else setError("Invalid email or password.");
  };

  return (
    <div>
      <div className="mb-4 flex rounded-lg border border-white/10 p-1">
        {["student", "admin"].map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => {
              setTab(t);
              setError("");
            }}
            className={`flex-1 rounded-md py-2 text-sm font-medium capitalize transition ${
              tab === t ? "bg-gold text-navy" : "text-white/60 hover:text-white"
            }`}
          >
            {t} login
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {tab === "student" && (
          <Input
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@college.edu"
            required
          />
        )}
        <Input
          label="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder={tab === "admin" ? "Admin@123" : "••••••••"}
          required
        />
        {error && (
          <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-400">
            {error}
          </p>
        )}
        <Btn type="submit" className="w-full">
          Sign In
        </Btn>
      </form>

      {tab === "student" && (
        <p
          className={`text-center text-sm text-white/50 ${compact ? "mt-4" : "mt-6"}`}
        >
          New student?{" "}
          <button
            type="button"
            onClick={onSignup}
            className="font-medium text-gold hover:underline"
          >
            Create an account
          </button>
        </p>
      )}
    </div>
  );
}

/* ─── Landing ─── */

function LandingPage({
  students,
  onLoginStudent,
  onLoginAdmin,
  onSignup,
}) {
  const features = [
    {
      icon: BookOpen,
      title: "Study Materials",
      desc: "Curated notes, PDFs, and resources uploaded by faculty for your branch.",
    },
    {
      icon: ClipboardList,
      title: "Quizzes & Tests",
      desc: "Practice quizzes and monthly assessments with instant score tracking.",
    },
    {
      icon: BarChart3,
      title: "Progress Analytics",
      desc: "Track your performance over time with detailed score breakdowns.",
    },
    {
      icon: Shield,
      title: "Secure Portal",
      desc: "Role-based access for students and administrators.",
    },
  ];

  return (
    <div className="min-h-screen">
      <header className="border-b border-white/5 bg-navy/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Logo />
          <Btn onClick={onSignup}>Student Registration</Btn>
        </div>
      </header>

      <section id="login" className="relative overflow-hidden px-6 pb-24 pt-20">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(240,165,0,0.12)_0%,_transparent_55%)]" />
        <div className="pointer-events-none absolute -left-32 top-40 h-96 w-96 rounded-full bg-gold/5 blur-3xl" />
        <div className="relative mx-auto max-w-6xl">
          <div className="animate-fade-up max-w-3xl">
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-4 py-1.5 text-xs font-medium text-gold">
              <Sparkles size={14} /> Premier Engineering Learning Platform
            </p>
            <h1 className="font-display text-5xl font-bold leading-tight text-white md:text-6xl">
              Empowering Future{" "}
              <span className="text-gold">Engineers</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg text-white/60">
              L and T Solutions delivers branch-specific study materials, interactive
              quizzes, and monthly assessments — all in one professional learning hub.
            </p>
            <Btn onClick={onSignup} className="mt-8 px-8 py-3 text-base">
              Register as Student <ChevronRight size={18} />
            </Btn>
          </div>

          <Card className="mt-10 border-gold/20 lg:float-right lg:ml-8 lg:mt-0 lg:w-[380px]">
            <div className="mb-6 text-center">
              <h2 className="font-display text-2xl font-bold text-white">Sign In</h2>
              <p className="mt-1 text-sm text-white/50">
                Student login or Admin login
              </p>
            </div>
            <LoginForm
              students={students}
              onLoginStudent={onLoginStudent}
              onLoginAdmin={onLoginAdmin}
              onSignup={onSignup}
              compact
            />
          </Card>

          <div className="mt-20 grid gap-6 sm:grid-cols-2 lg:grid-cols-4 clear-both">
            {features.map((f, i) => (
              <Card
                key={f.title}
                className="animate-fade-up group hover:border-gold/30 transition-colors"
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <f.icon className="mb-4 text-gold" size={28} />
                <h3 className="font-display text-lg font-semibold text-white">
                  {f.title}
                </h3>
                <p className="mt-2 text-sm text-white/50">{f.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-white/5 bg-navy-light/40 px-6 py-16">
        <div className="mx-auto max-w-6xl text-center">
          <h2 className="font-display text-3xl font-bold text-white">
            Trusted by Engineering Colleges
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-white/50">
            Supporting ECE, CSE, EEE, MECH, and CIVIL branches with tailored content
            and assessments.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {BRANCHES.map((b) => (
              <span
                key={b}
                className="rounded-full border border-gold/20 bg-gold/5 px-5 py-2 text-sm font-medium text-gold"
              >
                {b}
              </span>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-white/5 px-6 py-8 text-center text-sm text-white/30">
        © 2026 L and T Solutions. All rights reserved.
      </footer>
    </div>
  );
}

/* ─── Login ─── */

function LoginPage({ students, onLoginStudent, onLoginAdmin, onSignup, onBack }) {
  return (
    <div className="flex min-h-screen items-center justify-center px-6 py-12">
      <div className="w-full max-w-md animate-fade-up">
        <button
          onClick={onBack}
          className="mb-6 flex items-center gap-2 text-sm text-white/50 hover:text-gold transition"
        >
          <ArrowLeft size={16} /> Back to home
        </button>
        <Card>
          <div className="mb-8 text-center">
            <Logo size="lg" />
            <p className="mt-2 text-sm text-white/50">Sign in to your account</p>
          </div>

          <LoginForm
            students={students}
            onLoginStudent={onLoginStudent}
            onLoginAdmin={onLoginAdmin}
            onSignup={onSignup}
          />
        </Card>
      </div>
    </div>
  );
}

/* ─── Signup ─── */

function StudentSignup({ onRegister, onBack, onLogin }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    dob: "",
    college: "",
    age: "",
    branch: BRANCHES[0],
    gender: GENDERS[0],
    password: "",
    confirm: "",
  });
  const [profilePic, setProfilePic] = useState(null);
  const [errors, setErrors] = useState({});
  const fileRef = useRef();

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handlePic = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setProfilePic(reader.result);
    reader.readAsDataURL(file);
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Name is required";
    if (!form.email.trim()) e.email = "Email is required";
    if (!form.dob) e.dob = "Date of birth is required";
    if (!form.college.trim()) e.college = "College is required";
    if (!form.age || form.age < 16 || form.age > 35)
      e.age = "Age must be between 16 and 35";
    if (form.password.length < 6)
      e.password = "Password must be at least 6 characters";
    if (form.password !== form.confirm) e.confirm = "Passwords do not match";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onRegister({
      id: uid(),
      ...form,
      age: Number(form.age),
      profilePic,
      registeredAt: new Date().toISOString(),
    });
  };

  return (
    <div className="min-h-screen px-6 py-12">
      <div className="mx-auto max-w-2xl animate-fade-up">
        <button
          onClick={onBack}
          className="mb-6 flex items-center gap-2 text-sm text-white/50 hover:text-gold transition"
        >
          <ArrowLeft size={16} /> Back to home
        </button>
        <Card>
          <div className="mb-8 text-center">
            <Logo />
            <h2 className="mt-4 font-display text-2xl font-bold text-white">
              Student Registration
            </h2>
            <p className="text-sm text-white/50">Join L and T Solutions today</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex flex-col items-center gap-3 pb-2">
              <div
                className="h-24 w-24 overflow-hidden rounded-full border-2 border-gold/40 bg-navy-muted flex items-center justify-center cursor-pointer"
                onClick={() => fileRef.current?.click()}
              >
                {profilePic ? (
                  <img src={profilePic} alt="Profile" className="h-full w-full object-cover" />
                ) : (
                  <Users className="text-white/30" size={36} />
                )}
              </div>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handlePic}
              />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="text-xs text-gold hover:underline"
              >
                Upload profile picture
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Full Name"
                value={form.name}
                onChange={(e) => set("name", e.target.value)}
                error={errors.name}
                placeholder="John Doe"
              />
              <Input
                label="Email"
                type="email"
                value={form.email}
                onChange={(e) => set("email", e.target.value)}
                error={errors.email}
                placeholder="john@college.edu"
              />
              <Input
                label="Date of Birth"
                type="date"
                value={form.dob}
                onChange={(e) => set("dob", e.target.value)}
                error={errors.dob}
              />
              <Input
                label="Age"
                type="number"
                min={16}
                max={35}
                value={form.age}
                onChange={(e) => set("age", e.target.value)}
                error={errors.age}
                placeholder="20"
              />
              <Input
                label="College"
                value={form.college}
                onChange={(e) => set("college", e.target.value)}
                error={errors.college}
                placeholder="ABC Engineering College"
                className="sm:col-span-2"
              />
              <Select
                label="Branch (ECE, CSE, EEE, MECH, CIVIL)"
                value={form.branch}
                onChange={(e) => set("branch", e.target.value)}
                options={BRANCHES}
              />
              <Select
                label="Gender"
                value={form.gender}
                onChange={(e) => set("gender", e.target.value)}
                options={GENDERS}
              />
              <Input
                label="Password"
                type="password"
                value={form.password}
                onChange={(e) => set("password", e.target.value)}
                error={errors.password}
              />
              <Input
                label="Confirm Password"
                type="password"
                value={form.confirm}
                onChange={(e) => set("confirm", e.target.value)}
                error={errors.confirm}
              />
            </div>

            <Btn type="submit" className="w-full mt-2">
              <GraduationCap size={18} /> Create Account
            </Btn>
          </form>

          <p className="mt-6 text-center text-sm text-white/50">
            Already registered?{" "}
            <button onClick={onLogin} className="text-gold hover:underline font-medium">
              Sign in
            </button>
          </p>
        </Card>
      </div>
    </div>
  );
}

/* ─── Quiz / Test Attempt ─── */

function AttemptExam({ title, questions, duration, onSubmit, onCancel }) {
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(duration * 60);
  const submittedRef = useRef(false);

  const calcScore = () => {
    let correct = 0;
    questions.forEach((q, i) => {
      if (Number(answers[i]) === q.correct) correct++;
    });
    return { correct, total: questions.length };
  };

  const handleSubmit = () => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    setSubmitted(true);
    onSubmit(calcScore());
  };

  useEffect(() => {
    if (!duration) return;
    const t = setInterval(() => {
      setTimeLeft((s) => {
        if (s <= 1) {
          clearInterval(t);
          if (!submittedRef.current) handleSubmit();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [duration]);

  const score = useMemo(() => {
    if (!submitted) return null;
    return calcScore();
  }, [submitted, answers, questions]);

  const mins = Math.floor(timeLeft / 60);
  const secs = timeLeft % 60;

  if (submitted && score) {
    const pct = Math.round((score.correct / score.total) * 100);
    return (
      <Card className="max-w-lg mx-auto text-center animate-fade-up">
        <Trophy className="mx-auto mb-4 text-gold" size={48} />
        <h3 className="font-display text-2xl font-bold text-white">Results</h3>
        <p className="mt-2 text-white/60">{title}</p>
        <p className="mt-6 font-display text-5xl font-bold text-gold">{pct}%</p>
        <p className="mt-2 text-white/50">
          {score.correct} / {score.total} correct
        </p>
        <Btn className="mt-8" onClick={onCancel}>
          Back to portal
        </Btn>
      </Card>
    );
  }

  return (
    <div className="mx-auto max-w-2xl animate-fade-up">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="font-display text-2xl font-bold text-white">{title}</h2>
        {duration > 0 && (
          <span className="flex items-center gap-2 rounded-full bg-gold/10 px-4 py-1.5 text-sm text-gold">
            <Clock size={16} />
            {mins}:{secs.toString().padStart(2, "0")}
          </span>
        )}
      </div>
      <div className="space-y-6">
        {questions.map((q, qi) => (
          <Card key={qi}>
            <p className="font-medium text-white">
              {qi + 1}. {q.text}
            </p>
            <div className="mt-4 space-y-2">
              {q.options.map((opt, oi) => (
                <label
                  key={oi}
                  className={`flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 transition ${
                    Number(answers[qi]) === oi
                      ? "border-gold bg-gold/10"
                      : "border-white/10 hover:border-white/20"
                  }`}
                >
                  <input
                    type="radio"
                    name={`q-${qi}`}
                    checked={Number(answers[qi]) === oi}
                    onChange={() => setAnswers((a) => ({ ...a, [qi]: oi }))}
                    className="accent-gold"
                  />
                  <span className="text-sm text-white/80">{opt}</span>
                </label>
              ))}
            </div>
          </Card>
        ))}
      </div>
      <div className="mt-8 flex gap-3">
        <Btn variant="ghost" onClick={onCancel}>
          Cancel
        </Btn>
        <Btn
          onClick={handleSubmit}
          disabled={Object.keys(answers).length < questions.length}
        >
          Submit Answers
        </Btn>
      </div>
    </div>
  );
}

/* ─── Admin Dashboard ─── */

function AdminDashboard({
  students,
  materials,
  quizzes,
  tests,
  attempts,
  onAddMaterial,
  onAddQuiz,
  onAddTest,
  onDeleteMaterial,
  onDeleteQuiz,
  onDeleteTest,
  onLogout,
}) {
  const [tab, setTab] = useState("overview");
  const matFileRef = useRef();
  const [matFile, setMatFile] = useState(null);
  const [matForm, setMatForm] = useState({
    subject: "",
    chapterName: "",
    chapterNo: "",
    branch: BRANCHES[0],
  });
  const [quizForm, setQuizForm] = useState({
    title: "",
    branch: BRANCHES[0],
    questions: [{ text: "", options: ["", "", "", ""], correct: 0 }],
  });
  const [testForm, setTestForm] = useState({
    title: "",
    month: new Date().toLocaleString("default", { month: "long" }),
    branch: BRANCHES[0],
    duration: 30,
    questions: [{ text: "", options: ["", "", "", ""], correct: 0 }],
  });

  const nav = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "materials", label: "Study Materials", icon: Upload },
    { id: "quizzes", label: "Quizzes", icon: ClipboardList },
    { id: "tests", label: "Monthly Tests", icon: Calendar },
    { id: "students", label: "Students", icon: Users },
  ];

  const avgScore = useMemo(() => {
    if (!attempts.length) return 0;
    const sum = attempts.reduce((a, x) => a + (x.correct / x.total) * 100, 0);
    return Math.round(sum / attempts.length);
  }, [attempts]);

  const branchCounts = useMemo(() => {
    const c = {};
    BRANCHES.forEach((b) => (c[b] = 0));
    students.forEach((s) => {
      if (c[s.branch] !== undefined) c[s.branch]++;
    });
    return c;
  }, [students]);

  const scoreByBranch = useMemo(() => {
    return BRANCHES.map((b) => {
      const branchAttempts = attempts.filter((a) => {
        const s = students.find((st) => st.id === a.studentId);
        return s?.branch === b;
      });
      const avg =
        branchAttempts.length > 0
          ? Math.round(
              branchAttempts.reduce(
                (acc, a) => acc + (a.correct / a.total) * 100,
                0
              ) / branchAttempts.length
            )
          : 0;
      return { label: b, value: avg };
    });
  }, [attempts, students]);

  const attemptsByType = useMemo(() => {
    const test = attempts.filter((a) => a.type === "test").length;
    const quiz = attempts.filter((a) => a.type === "quiz").length;
    return [
      { label: "Quizzes", value: quiz },
      { label: "Monthly Tests", value: test },
    ];
  }, [attempts]);

  const handleMatFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setMatFile({
        fileName: file.name,
        fileType: file.type,
        fileData: reader.result,
        textContent: file.type.startsWith("text/") ? reader.result : null,
      });
    };
    if (file.type.startsWith("text/")) reader.readAsText(file);
    else reader.readAsDataURL(file);
  };

  const addQuestion = (setter) =>
    setter((f) => ({
      ...f,
      questions: [
        ...f.questions,
        { text: "", options: ["", "", "", ""], correct: 0 },
      ],
    }));

  return (
    <div className="flex min-h-screen">
      <aside className="w-64 shrink-0 border-r border-white/5 bg-navy-light/60 p-6">
        <Logo size="sm" />
        <p className="mt-1 text-xs text-gold/80">Admin Portal</p>
        <nav className="mt-8 space-y-1">
          {nav.map((n) => (
            <button
              key={n.id}
              onClick={() => setTab(n.id)}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
                tab === n.id
                  ? "bg-gold/15 text-gold"
                  : "text-white/60 hover:bg-white/5 hover:text-white"
              }`}
            >
              <n.icon size={18} />
              {n.label}
            </button>
          ))}
        </nav>
        <Btn variant="ghost" className="mt-8 w-full" onClick={onLogout}>
          <LogOut size={16} /> Sign Out
        </Btn>
      </aside>

      <main className="flex-1 overflow-auto p-8">
        {tab === "overview" && (
          <div className="animate-fade-up">
            <h1 className="font-display text-3xl font-bold text-white">Dashboard</h1>
            <p className="mt-1 text-white/50">Platform overview and analytics</p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard icon={Users} label="Students" value={students.length} />
              <StatCard icon={FileText} label="Materials" value={materials.length} />
              <StatCard icon={ClipboardList} label="Quizzes" value={quizzes.length} />
              <StatCard icon={Calendar} label="Monthly Tests" value={tests.length} />
              <StatCard
                icon={Target}
                label="Avg Score"
                value={`${avgScore}%`}
                sub={`${attempts.length} attempts`}
              />
            </div>
            <div className="mt-8 grid gap-6 lg:grid-cols-2">
              <Card>
                <h3 className="font-display text-lg font-semibold text-white">
                  Students by Branch
                </h3>
                <div className="mt-6">
                  <BarChart
                    data={BRANCHES.map((b) => ({
                      label: b,
                      value: branchCounts[b],
                    }))}
                  />
                </div>
              </Card>
              <Card>
                <h3 className="font-display text-lg font-semibold text-white">
                  Average Score by Branch
                </h3>
                <div className="mt-6">
                  <BarChart data={scoreByBranch} valueSuffix="%" />
                </div>
              </Card>
              <Card>
                <h3 className="font-display text-lg font-semibold text-white">
                  Quiz vs Test Attempts
                </h3>
                <div className="mt-6">
                  <BarChart data={attemptsByType} />
                </div>
              </Card>
              <Card>
                <h3 className="font-display text-lg font-semibold text-white">
                  Student Stats Summary
                </h3>
                <div className="mt-6 space-y-3 text-sm text-white/60">
                  <p>
                    Total registrations:{" "}
                    <span className="font-medium text-gold">{students.length}</span>
                  </p>
                  <p>
                    Materials uploaded:{" "}
                    <span className="font-medium text-gold">{materials.length}</span>
                  </p>
                  <p>
                    Quiz attempts:{" "}
                    <span className="font-medium text-gold">
                      {attempts.filter((a) => a.type === "quiz").length}
                    </span>
                  </p>
                  <p>
                    Monthly test attempts:{" "}
                    <span className="font-medium text-gold">
                      {attempts.filter((a) => a.type === "test").length}
                    </span>
                  </p>
                </div>
              </Card>
            </div>
          </div>
        )}

        {tab === "materials" && (
          <div className="animate-fade-up">
            <h1 className="font-display text-3xl font-bold text-white">Study Materials</h1>
            <Card className="mt-6">
              <h3 className="mb-4 font-medium text-white">Upload Material</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Subject"
                  value={matForm.subject}
                  onChange={(e) =>
                    setMatForm((f) => ({ ...f, subject: e.target.value }))
                  }
                  placeholder="e.g. Data Structures"
                />
                <Select
                  label="Branch"
                  value={matForm.branch}
                  onChange={(e) =>
                    setMatForm((f) => ({ ...f, branch: e.target.value }))
                  }
                  options={BRANCHES}
                />
                <Input
                  label="Chapter No."
                  type="number"
                  min={1}
                  value={matForm.chapterNo}
                  onChange={(e) =>
                    setMatForm((f) => ({ ...f, chapterNo: e.target.value }))
                  }
                  placeholder="1"
                />
                <Input
                  label="Chapter Name"
                  value={matForm.chapterName}
                  onChange={(e) =>
                    setMatForm((f) => ({ ...f, chapterName: e.target.value }))
                  }
                  placeholder="e.g. Introduction to Arrays"
                />
                <label className="block space-y-1.5 sm:col-span-2">
                  <span className="text-xs font-medium uppercase tracking-wider text-white/60">
                    Upload File (PDF, image, or document)
                  </span>
                  <input
                    ref={matFileRef}
                    type="file"
                    accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg"
                    onChange={handleMatFile}
                    className="w-full rounded-lg border border-white/10 bg-navy-light px-4 py-2.5 text-sm text-white file:mr-4 file:rounded file:border-0 file:bg-gold file:px-3 file:py-1 file:text-navy file:text-sm"
                  />
                  {matFile && (
                    <p className="text-xs text-gold">{matFile.fileName} selected</p>
                  )}
                </label>
              </div>
              <Btn
                className="mt-4"
                onClick={() => {
                  if (
                    !matForm.subject.trim() ||
                    !matForm.chapterName.trim() ||
                    !matForm.chapterNo ||
                    !matFile
                  )
                    return;
                  onAddMaterial({
                    id: uid(),
                    subject: matForm.subject.trim(),
                    chapterName: matForm.chapterName.trim(),
                    chapterNo: Number(matForm.chapterNo),
                    branch: matForm.branch,
                    fileName: matFile.fileName,
                    fileType: matFile.fileType,
                    fileData: matFile.fileData,
                    textContent: matFile.textContent,
                    uploadedAt: new Date().toISOString(),
                  });
                  setMatForm({
                    subject: "",
                    chapterName: "",
                    chapterNo: "",
                    branch: BRANCHES[0],
                  });
                  setMatFile(null);
                  if (matFileRef.current) matFileRef.current.value = "";
                }}
              >
                <Upload size={16} /> Upload
              </Btn>
            </Card>
            <div className="mt-6 space-y-3">
              {sortByChapterNo(materials).map((m) => (
                <Card key={m.id} className="flex items-center justify-between py-4">
                  <div>
                    <p className="font-medium text-white">
                      Ch. {chapterNum(m)} — {chapterLabel(m)}
                    </p>
                    <p className="text-sm text-white/50">
                      {m.subject} · {m.branch} · {m.fileName}
                    </p>
                  </div>
                  <button
                    onClick={() => onDeleteMaterial(m.id)}
                    className="text-red-400 hover:text-red-300"
                  >
                    <Trash2 size={18} />
                  </button>
                </Card>
              ))}
              {!materials.length && (
                <p className="text-center text-white/40 py-8">No materials uploaded yet.</p>
              )}
            </div>
          </div>
        )}

        {tab === "quizzes" && (
          <div className="animate-fade-up">
            <h1 className="font-display text-3xl font-bold text-white">Quiz Manager</h1>
            <Card className="mt-6">
              <Input
                label="Quiz Title"
                value={quizForm.title}
                onChange={(e) =>
                  setQuizForm((f) => ({ ...f, title: e.target.value }))
                }
                className="mb-4"
              />
              <Select
                label="Branch"
                value={quizForm.branch}
                onChange={(e) =>
                  setQuizForm((f) => ({ ...f, branch: e.target.value }))
                }
                options={BRANCHES}
              />
              <div className="mt-6 space-y-6">
                {quizForm.questions.map((q, qi) => (
                  <div
                    key={qi}
                    className="rounded-lg border border-white/10 p-4 space-y-3"
                  >
                    <Input
                      label={`Question ${qi + 1}`}
                      value={q.text}
                      onChange={(e) => {
                        const qs = [...quizForm.questions];
                        qs[qi] = { ...qs[qi], text: e.target.value };
                        setQuizForm((f) => ({ ...f, questions: qs }));
                      }}
                    />
                    {q.options.map((opt, oi) => (
                      <div key={oi} className="flex items-center gap-2">
                        <input
                          type="radio"
                          name={`correct-${qi}`}
                          checked={q.correct === oi}
                          onChange={() => {
                            const qs = [...quizForm.questions];
                            qs[qi] = { ...qs[qi], correct: oi };
                            setQuizForm((f) => ({ ...f, questions: qs }));
                          }}
                          className="accent-gold"
                        />
                        <input
                          className="flex-1 rounded-lg border border-white/10 bg-navy px-3 py-2 text-sm text-white"
                          value={opt}
                          placeholder={`Option ${oi + 1}`}
                          onChange={(e) => {
                            const qs = [...quizForm.questions];
                            const opts = [...qs[qi].options];
                            opts[oi] = e.target.value;
                            qs[qi] = { ...qs[qi], options: opts };
                            setQuizForm((f) => ({ ...f, questions: qs }));
                          }}
                        />
                      </div>
                    ))}
                  </div>
                ))}
              </div>
              <div className="mt-4 flex gap-3">
                <Btn variant="outline" onClick={() => addQuestion(setQuizForm)}>
                  <Plus size={16} /> Add Question
                </Btn>
                <Btn
                  onClick={() => {
                    if (!quizForm.title) return;
                    onAddQuiz({ id: uid(), ...quizForm });
                    setQuizForm({
                      title: "",
                      branch: BRANCHES[0],
                      questions: [
                        { text: "", options: ["", "", "", ""], correct: 0 },
                      ],
                    });
                  }}
                >
                  Create Quiz
                </Btn>
              </div>
            </Card>
            <div className="mt-6 space-y-3">
              {quizzes.map((q) => (
                <Card key={q.id} className="flex items-center justify-between py-4">
                  <div>
                    <p className="font-medium text-white">{q.title}</p>
                    <p className="text-sm text-white/50">
                      {q.branch} · {q.questions.length} questions
                    </p>
                  </div>
                  <button
                    onClick={() => onDeleteQuiz(q.id)}
                    className="text-red-400 hover:text-red-300"
                  >
                    <Trash2 size={18} />
                  </button>
                </Card>
              ))}
            </div>
          </div>
        )}

        {tab === "tests" && (
          <div className="animate-fade-up">
            <h1 className="font-display text-3xl font-bold text-white">Monthly Tests</h1>
            <Card className="mt-6">
              <div className="grid gap-4 sm:grid-cols-3 mb-4">
                <Input
                  label="Test Title"
                  value={testForm.title}
                  onChange={(e) =>
                    setTestForm((f) => ({ ...f, title: e.target.value }))
                  }
                />
                <Input
                  label="Month"
                  value={testForm.month}
                  onChange={(e) =>
                    setTestForm((f) => ({ ...f, month: e.target.value }))
                  }
                />
                <Select
                  label="Branch"
                  value={testForm.branch}
                  onChange={(e) =>
                    setTestForm((f) => ({ ...f, branch: e.target.value }))
                  }
                  options={BRANCHES}
                />
              </div>
              <Input
                label="Duration (minutes)"
                type="number"
                value={testForm.duration}
                onChange={(e) =>
                  setTestForm((f) => ({ ...f, duration: Number(e.target.value) }))
                }
              />
              <div className="mt-6 space-y-6">
                {testForm.questions.map((q, qi) => (
                  <div
                    key={qi}
                    className="rounded-lg border border-white/10 p-4 space-y-3"
                  >
                    <Input
                      label={`Question ${qi + 1}`}
                      value={q.text}
                      onChange={(e) => {
                        const qs = [...testForm.questions];
                        qs[qi] = { ...qs[qi], text: e.target.value };
                        setTestForm((f) => ({ ...f, questions: qs }));
                      }}
                    />
                    {q.options.map((opt, oi) => (
                      <div key={oi} className="flex items-center gap-2">
                        <input
                          type="radio"
                          name={`test-correct-${qi}`}
                          checked={q.correct === oi}
                          onChange={() => {
                            const qs = [...testForm.questions];
                            qs[qi] = { ...qs[qi], correct: oi };
                            setTestForm((f) => ({ ...f, questions: qs }));
                          }}
                          className="accent-gold"
                        />
                        <input
                          className="flex-1 rounded-lg border border-white/10 bg-navy px-3 py-2 text-sm text-white"
                          value={opt}
                          placeholder={`Option ${oi + 1}`}
                          onChange={(e) => {
                            const qs = [...testForm.questions];
                            const opts = [...qs[qi].options];
                            opts[oi] = e.target.value;
                            qs[qi] = { ...qs[qi], options: opts };
                            setTestForm((f) => ({ ...f, questions: qs }));
                          }}
                        />
                      </div>
                    ))}
                  </div>
                ))}
              </div>
              <div className="mt-4 flex gap-3">
                <Btn variant="outline" onClick={() => addQuestion(setTestForm)}>
                  <Plus size={16} /> Add Question
                </Btn>
                <Btn
                  onClick={() => {
                    if (!testForm.title) return;
                    onAddTest({ id: uid(), ...testForm });
                    setTestForm({
                      title: "",
                      month: new Date().toLocaleString("default", {
                        month: "long",
                      }),
                      branch: BRANCHES[0],
                      duration: 30,
                      questions: [
                        { text: "", options: ["", "", "", ""], correct: 0 },
                      ],
                    });
                  }}
                >
                  Create Monthly Test
                </Btn>
              </div>
            </Card>
            <div className="mt-6 space-y-3">
              {tests.map((t) => (
                <Card key={t.id} className="flex items-center justify-between py-4">
                  <div>
                    <p className="font-medium text-white">{t.title}</p>
                    <p className="text-sm text-white/50">
                      {t.month} · {t.branch} · {t.duration} min ·{" "}
                      {t.questions.length} Qs
                    </p>
                  </div>
                  <button
                    onClick={() => onDeleteTest(t.id)}
                    className="text-red-400 hover:text-red-300"
                  >
                    <Trash2 size={18} />
                  </button>
                </Card>
              ))}
            </div>
          </div>
        )}

        {tab === "students" && (
          <div className="animate-fade-up">
            <h1 className="font-display text-3xl font-bold text-white">Student Directory</h1>
            <div className="mt-6 overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-left text-white/50">
                    <th className="pb-3 pr-4">Student</th>
                    <th className="pb-3 pr-4">College</th>
                    <th className="pb-3 pr-4">Branch</th>
                    <th className="pb-3 pr-4">Gender</th>
                    <th className="pb-3 pr-4">DOB</th>
                    <th className="pb-3 pr-4">Age</th>
                    <th className="pb-3">Avg Score</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((s) => {
                    const studentAttempts = attempts.filter(
                      (a) => a.studentId === s.id
                    );
                    const avg =
                      studentAttempts.length > 0
                        ? Math.round(
                            studentAttempts.reduce(
                              (acc, a) => acc + (a.correct / a.total) * 100,
                              0
                            ) / studentAttempts.length
                          )
                        : "—";
                    return (
                      <tr key={s.id} className="border-b border-white/5">
                        <td className="py-4 pr-4">
                          <div className="flex items-center gap-3">
                            <div className="h-9 w-9 overflow-hidden rounded-full bg-navy-muted">
                              {s.profilePic ? (
                                <img
                                  src={s.profilePic}
                                  alt=""
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <Users className="m-auto text-white/30" size={18} />
                              )}
                            </div>
                            <div>
                              <p className="font-medium text-white">{s.name}</p>
                              <p className="text-xs text-white/40">{s.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 pr-4 text-white/70">{s.college}</td>
                        <td className="py-4 pr-4">
                          <span className="rounded bg-gold/10 px-2 py-0.5 text-xs text-gold">
                            {s.branch}
                          </span>
                        </td>
                        <td className="py-4 pr-4 text-white/70">{s.gender}</td>
                        <td className="py-4 pr-4 text-white/70">{s.dob}</td>
                        <td className="py-4 pr-4 text-white/70">{s.age}</td>
                        <td className="py-4 text-gold">{avg}%</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {!students.length && (
                <p className="py-12 text-center text-white/40">No students registered yet.</p>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

/* ─── Student Portal ─── */

function StudentPortal({
  student,
  materials,
  quizzes,
  tests,
  attempts,
  onAttempt,
  onLogout,
}) {
  const [tab, setTab] = useState("dashboard");
  const [activeExam, setActiveExam] = useState(null);
  const [matNav, setMatNav] = useState({
    step: "subjects",
    subject: null,
    material: null,
  });

  const myMaterials = materials.filter((m) => m.branch === student.branch);

  const subjects = useMemo(() => {
    const names = [
      ...new Set(myMaterials.map((m) => m.subject).filter(Boolean)),
    ];
    return names.sort((a, b) => a.localeCompare(b));
  }, [myMaterials]);

  const chaptersForSubject = useMemo(() => {
    if (!matNav.subject) return [];
    return sortByChapterNo(
      myMaterials.filter((m) => m.subject === matNav.subject)
    );
  }, [myMaterials, matNav.subject]);

  useEffect(() => {
    if (tab !== "materials") {
      setMatNav({ step: "subjects", subject: null, material: null });
    }
  }, [tab]);
  const myQuizzes = quizzes.filter((q) => q.branch === student.branch);
  const myTests = tests.filter((t) => t.branch === student.branch);
  const myAttempts = attempts.filter((a) => a.studentId === student.id);

  const nav = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "materials", label: "Study Materials", icon: BookOpen },
    { id: "quizzes", label: "Quizzes", icon: ClipboardList },
    { id: "tests", label: "Monthly Tests", icon: Calendar },
    { id: "scores", label: "My Scores", icon: Trophy },
  ];

  const completedIds = new Set(
    myAttempts.map((a) => `${a.type}-${a.examId}`)
  );

  const scoreChartData = myAttempts.map((a) => ({
    label: a.title.length > 18 ? `${a.title.slice(0, 18)}…` : a.title,
    value: Math.round((a.correct / a.total) * 100),
  }));

  if (activeExam) {
    return (
      <div className="min-h-screen px-6 py-12">
        <AttemptExam
          title={activeExam.title}
          questions={activeExam.questions}
          duration={activeExam.duration || 0}
          onSubmit={(result) => {
            onAttempt({
              studentId: student.id,
              examId: activeExam.id,
              type: activeExam.type,
              title: activeExam.title,
              ...result,
              date: new Date().toISOString(),
            });
          }}
          onCancel={() => setActiveExam(null)}
        />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen">
      <aside className="w-64 shrink-0 border-r border-white/5 bg-navy-light/60 p-6">
        <Logo size="sm" />
        <div className="mt-6 flex items-center gap-3">
          <div className="h-12 w-12 overflow-hidden rounded-full border-2 border-gold/30">
            {student.profilePic ? (
              <img
                src={student.profilePic}
                alt=""
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-navy-muted">
                <Users className="text-white/30" size={20} />
              </div>
            )}
          </div>
          <div>
            <p className="text-sm font-medium text-white">{student.name}</p>
            <p className="text-xs text-gold">{student.branch}</p>
          </div>
        </div>
        <nav className="mt-8 space-y-1">
          {nav.map((n) => (
            <button
              key={n.id}
              onClick={() => setTab(n.id)}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
                tab === n.id
                  ? "bg-gold/15 text-gold"
                  : "text-white/60 hover:bg-white/5 hover:text-white"
              }`}
            >
              <n.icon size={18} />
              {n.label}
            </button>
          ))}
        </nav>
        <Btn variant="ghost" className="mt-8 w-full" onClick={onLogout}>
          <LogOut size={16} /> Sign Out
        </Btn>
      </aside>

      <main className="flex-1 overflow-auto p-8">
        {tab === "dashboard" && (
          <div className="animate-fade-up">
            <h1 className="font-display text-3xl font-bold text-white">
              Welcome, {student.name.split(" ")[0]}
            </h1>
            <p className="mt-1 text-white/50">{student.college}</p>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              <StatCard
                icon={BookOpen}
                label="Subjects"
                value={subjects.length}
              />
              <StatCard
                icon={ClipboardList}
                label="Quizzes"
                value={myQuizzes.length}
              />
              <StatCard icon={Calendar} label="Tests" value={myTests.length} />
            </div>
            {scoreChartData.length > 0 && (
              <Card className="mt-8">
                <h3 className="font-display text-lg font-semibold text-white">
                  Score Progress Chart
                </h3>
                <div className="mt-6">
                  <BarChart data={scoreChartData} valueSuffix="%" />
                </div>
              </Card>
            )}
            <Card className="mt-8">
              <h3 className="font-display text-lg font-semibold text-white">
                Recent Activity
              </h3>
              {myAttempts.length ? (
                <div className="mt-4 space-y-3">
                  {myAttempts
                    .slice(-5)
                    .reverse()
                    .map((a, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between rounded-lg bg-white/3 px-4 py-3"
                      >
                        <div className="flex items-center gap-3">
                          {a.correct / a.total >= 0.6 ? (
                            <CheckCircle2 className="text-green-400" size={18} />
                          ) : (
                            <XCircle className="text-red-400" size={18} />
                          )}
                          <span className="text-sm text-white/80">{a.title}</span>
                        </div>
                        <span className="text-sm font-medium text-gold">
                          {Math.round((a.correct / a.total) * 100)}%
                        </span>
                      </div>
                    ))}
                </div>
              ) : (
                <p className="mt-4 text-white/40 text-sm">
                  No quiz or test attempts yet. Start learning!
                </p>
              )}
            </Card>
          </div>
        )}

        {tab === "materials" && (
          <div className="animate-fade-up">
            <h1 className="font-display text-3xl font-bold text-white">
              Study Materials
            </h1>
            <div className="mb-4 flex flex-wrap items-center gap-3">
              {matNav.step !== "subjects" && (
                <button
                  type="button"
                  onClick={() => {
                    if (matNav.step === "document") {
                      setMatNav((n) => ({
                        ...n,
                        step: "chapters",
                        material: null,
                      }));
                    } else {
                      setMatNav({
                        step: "subjects",
                        subject: null,
                        material: null,
                      });
                    }
                  }}
                  className="flex items-center gap-2 text-sm text-gold hover:underline"
                >
                  <ArrowLeft size={16} /> Back
                </button>
              )}
              <div className="flex flex-wrap items-center gap-2 text-sm text-white/40">
                <span
                  className={
                    matNav.step === "subjects"
                      ? "text-gold"
                      : "cursor-pointer hover:text-white"
                  }
                  onClick={() =>
                    matNav.step !== "subjects" &&
                    setMatNav({ step: "subjects", subject: null, material: null })
                  }
                >
                  Subjects
                </span>
                {matNav.subject && (
                  <>
                    <ChevronRight size={14} />
                    <span
                      className={
                        matNav.step === "chapters"
                          ? "text-gold"
                          : "cursor-pointer hover:text-white"
                      }
                      onClick={() =>
                        matNav.step === "document" &&
                        setMatNav((n) => ({
                          ...n,
                          step: "chapters",
                          material: null,
                        }))
                      }
                    >
                      {matNav.subject}
                    </span>
                  </>
                )}
                {matNav.material && (
                  <>
                    <ChevronRight size={14} />
                    <span className="text-gold">
                      Ch. {chapterNum(matNav.material)} —{" "}
                      {chapterLabel(matNav.material)}
                    </span>
                  </>
                )}
              </div>
            </div>
            <p className="mt-1 text-white/50">
              {matNav.step === "subjects" &&
                `Select a subject · ${student.branch}`}
              {matNav.step === "chapters" &&
                `Chapters in ${matNav.subject} (sorted by chapter number)`}
              {matNav.step === "document" && "Document preview"}
            </p>

            {matNav.step === "subjects" && (
              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {subjects.map((subject) => {
                  const count = myMaterials.filter(
                    (m) => m.subject === subject
                  ).length;
                  return (
                    <Card
                      key={subject}
                      className="cursor-pointer transition hover:border-gold/40"
                      onClick={() =>
                        setMatNav({
                          step: "chapters",
                          subject,
                          material: null,
                        })
                      }
                    >
                      <BookOpen className="mb-3 text-gold" size={28} />
                      <h3 className="font-display text-lg font-semibold text-white">
                        {subject}
                      </h3>
                      <p className="mt-2 text-sm text-white/50">
                        {count} chapter{count !== 1 ? "s" : ""}
                      </p>
                      <p className="mt-3 flex items-center gap-1 text-xs text-gold">
                        View chapters <ChevronRight size={14} />
                      </p>
                    </Card>
                  );
                })}
                {!subjects.length && (
                  <p className="col-span-full py-12 text-center text-white/40">
                    No study materials available for your branch yet.
                  </p>
                )}
              </div>
            )}

            {matNav.step === "chapters" && (
              <div className="mt-6 space-y-3">
                {chaptersForSubject.map((m) => (
                  <Card
                    key={m.id}
                    className="flex cursor-pointer items-center justify-between transition hover:border-gold/40"
                    onClick={() =>
                      setMatNav({
                        step: "document",
                        subject: matNav.subject,
                        material: m,
                      })
                    }
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-gold/15 font-display text-lg font-bold text-gold">
                        {chapterNum(m)}
                      </div>
                      <div>
                        <p className="font-medium text-white">
                          Chapter {chapterNum(m)}: {chapterLabel(m)}
                        </p>
                        <p className="text-sm text-white/50">{m.fileName}</p>
                      </div>
                    </div>
                    <ChevronRight className="text-gold" size={20} />
                  </Card>
                ))}
                {!chaptersForSubject.length && (
                  <p className="py-12 text-center text-white/40">
                    No chapters uploaded for this subject yet.
                  </p>
                )}
              </div>
            )}

            {matNav.step === "document" && matNav.material && (
              <div className="mt-6">
                <DocumentPanel material={matNav.material} />
              </div>
            )}
          </div>
        )}

        {tab === "quizzes" && (
          <div className="animate-fade-up">
            <h1 className="font-display text-3xl font-bold text-white">Quizzes</h1>
            <div className="mt-6 space-y-4">
              {myQuizzes.map((q) => {
                const done = completedIds.has(`quiz-${q.id}`);
                return (
                  <Card key={q.id} className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium text-white">{q.title}</h3>
                      <p className="text-sm text-white/50">
                        {q.questions.length} questions
                      </p>
                    </div>
                    {done ? (
                      <span className="text-sm text-green-400 flex items-center gap-1">
                        <CheckCircle2 size={16} /> Completed
                      </span>
                    ) : (
                      <Btn
                        onClick={() =>
                          setActiveExam({
                            id: q.id,
                            title: q.title,
                            questions: q.questions,
                            type: "quiz",
                            duration: 0,
                          })
                        }
                      >
                        Start Quiz
                      </Btn>
                    )}
                  </Card>
                );
              })}
              {!myQuizzes.length && (
                <p className="py-12 text-center text-white/40">No quizzes available.</p>
              )}
            </div>
          </div>
        )}

        {tab === "tests" && (
          <div className="animate-fade-up">
            <h1 className="font-display text-3xl font-bold text-white">
              Monthly Tests
            </h1>
            <div className="mt-6 space-y-4">
              {myTests.map((t) => {
                const done = completedIds.has(`test-${t.id}`);
                return (
                  <Card key={t.id} className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium text-white">{t.title}</h3>
                      <p className="text-sm text-white/50">
                        {t.month} · {t.duration} min · {t.questions.length} questions
                      </p>
                    </div>
                    {done ? (
                      <span className="text-sm text-green-400 flex items-center gap-1">
                        <CheckCircle2 size={16} /> Completed
                      </span>
                    ) : (
                      <Btn
                        onClick={() =>
                          setActiveExam({
                            id: t.id,
                            title: t.title,
                            questions: t.questions,
                            type: "test",
                            duration: t.duration,
                          })
                        }
                      >
                        Start Test
                      </Btn>
                    )}
                  </Card>
                );
              })}
              {!myTests.length && (
                <p className="py-12 text-center text-white/40">No monthly tests yet.</p>
              )}
            </div>
          </div>
        )}

        {tab === "scores" && (
          <div className="animate-fade-up">
            <h1 className="font-display text-3xl font-bold text-white">My Scores</h1>
            <div className="mt-6 space-y-3">
              {myAttempts.map((a, i) => (
                <Card key={i} className="flex items-center justify-between py-4">
                  <div>
                    <p className="font-medium text-white">{a.title}</p>
                    <p className="text-xs text-white/40 capitalize">
                      {a.type} · {new Date(a.date).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-display text-2xl font-bold text-gold">
                      {Math.round((a.correct / a.total) * 100)}%
                    </p>
                    <p className="text-xs text-white/40">
                      {a.correct}/{a.total}
                    </p>
                  </div>
                </Card>
              ))}
              {!myAttempts.length && (
                <p className="py-12 text-center text-white/40">
                  Complete a quiz or test to see your scores here.
                </p>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

/* ─── App Root ─── */

export default function App() {
  const [view, setView] = useState("landing");
  const [students, setStudents] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [tests, setTests] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [currentStudent, setCurrentStudent] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const handleRegister = (data) => {
    if (students.some((s) => s.email.toLowerCase() === data.email.toLowerCase())) {
      showToast("Email already registered.");
      return;
    }
    setStudents((s) => [...s, data]);
    showToast("Registration successful! Please sign in.");
    setView("login");
  };

  return (
    <div className="min-h-screen bg-navy">
      {toast && (
        <div className="fixed top-6 right-6 z-50 animate-fade-up rounded-lg border border-gold/30 bg-navy-light px-5 py-3 text-sm text-gold shadow-lg">
          {toast}
        </div>
      )}

      {view === "landing" && (
        <LandingPage
          students={students}
          onLoginStudent={(s) => {
            setCurrentStudent(s);
            setView("student");
          }}
          onLoginAdmin={() => setView("admin")}
          onSignup={() => setView("signup")}
        />
      )}

      {view === "login" && (
        <LoginPage
          students={students}
          onLoginStudent={(s) => {
            setCurrentStudent(s);
            setView("student");
          }}
          onLoginAdmin={() => setView("admin")}
          onSignup={() => setView("signup")}
          onBack={() => setView("landing")}
        />
      )}

      {view === "signup" && (
        <StudentSignup
          onRegister={handleRegister}
          onBack={() => setView("landing")}
          onLogin={() => setView("login")}
        />
      )}

      {view === "admin" && (
        <AdminDashboard
          students={students}
          materials={materials}
          quizzes={quizzes}
          tests={tests}
          attempts={attempts}
          onAddMaterial={(m) => setMaterials((x) => [...x, m])}
          onAddQuiz={(q) => setQuizzes((x) => [...x, q])}
          onAddTest={(t) => setTests((x) => [...x, t])}
          onDeleteMaterial={(id) =>
            setMaterials((x) => x.filter((m) => m.id !== id))
          }
          onDeleteQuiz={(id) => setQuizzes((x) => x.filter((q) => q.id !== id))}
          onDeleteTest={(id) => setTests((x) => x.filter((t) => t.id !== id))}
          onLogout={() => setView("landing")}
        />
      )}

      {view === "student" && currentStudent && (
        <StudentPortal
          student={currentStudent}
          materials={materials}
          quizzes={quizzes}
          tests={tests}
          attempts={attempts}
          onAttempt={(a) => setAttempts((x) => [...x, a])}
          onLogout={() => {
            setCurrentStudent(null);
            setView("landing");
          }}
        />
      )}
    </div>
  );
}
