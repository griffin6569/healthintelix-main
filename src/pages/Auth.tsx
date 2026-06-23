import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Mail, Lock, User, ArrowRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import AppLogo from "@/components/AppLogo";
import { useAuth } from "@/hooks/useAuth";

type AuthMode = "login" | "signup" | "forgot" | "reset";

const getRecoveryModeFromUrl = (): AuthMode | null => {
  const searchParams = new URLSearchParams(window.location.search);
  const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));

  const isRecoveryRoute =
    searchParams.get("mode") === "reset-password" ||
    searchParams.get("type") === "recovery" ||
    hashParams.get("type") === "recovery";

  return isRecoveryRoute ? "reset" : null;
};

const Auth = () => {
  const [mode, setMode] = useState<AuthMode>(getRecoveryModeFromUrl() ?? "login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(false);
  const { session } = useAuth();
  const navigate = useNavigate();

  const isLogin = mode === "login";
  const isSignup = mode === "signup";
  const isForgotPassword = mode === "forgot";
  const isResetPassword = mode === "reset";

  useEffect(() => {
    const recoveryMode = getRecoveryModeFromUrl();

    if (recoveryMode === "reset") {
      setMode("reset");
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        setMode("reset");
        toast.info("Enter a new password to finish resetting your account.");
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setPassword("");
    setConfirmPassword("");

    if (nextMode !== "signup") {
      setFullName("");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isResetPassword && password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    setLoading(true);

    if (isLogin) {
      const { error } = await supabase.auth.signInWithPassword({ email, password });

      if (error) {
        toast.error(error.message);
      } else {
        toast.success("Welcome back!");
        navigate("/");
      }
    } else if (isSignup) {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName },
          emailRedirectTo: window.location.origin,
        },
      });

      if (error) {
        toast.error(error.message);
      } else {
        toast.success("Check your email to verify your account.");
      }
    } else if (isForgotPassword) {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth?mode=reset-password`,
      });

      if (error) {
        toast.error(error.message);
      } else {
        toast.success("Check your email for a password reset link.");
      }
    } else {
      if (!session) {
        toast.error("This reset link is invalid or has expired. Request a new link.");
        switchMode("forgot");
        setLoading(false);
        return;
      }

      const { error } = await supabase.auth.updateUser({ password });

      if (error) {
        toast.error(error.message);
      } else {
        toast.success("Password updated successfully.");
        setPassword("");
        setConfirmPassword("");
        navigate("/");
      }
    }

    setLoading(false);
  };

  const title = isLogin
    ? "Welcome Back"
    : isSignup
      ? "Create Account"
      : isForgotPassword
        ? "Forgot Password"
        : "Reset Password";

  const description = isLogin
    ? "Sign in to access health intelligence"
    : isSignup
      ? "Join the health surveillance network"
      : isForgotPassword
        ? "Enter your email and we'll send you a reset link"
        : "Choose a new password for your account";

  const passwordPlaceholder = isLogin ? "Enter your password" : "At least 6 characters";
  const submitLabel = isLogin
    ? "Sign In"
    : isSignup
      ? "Create Account"
      : isForgotPassword
        ? "Send Reset Link"
        : "Update Password";
  const submitDisabled = loading || (isResetPassword && !session);

  return (
    <div className="min-h-screen flex items-center justify-center relative">
      <div className="absolute inset-0 grid-bg opacity-40" />
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px]"
        style={{ background: "var(--gradient-glow)" }}
      />

      <div className="relative z-10 w-full max-w-md mx-4">
        <div className="text-center mb-8">
          <a href="/" className="inline-flex items-center gap-2">
            <AppLogo size="sm" />
          </a>
        </div>

        <div className="rounded-xl border border-border bg-card shadow-card p-8 space-y-6">
          <div className="text-center space-y-1">
            <h1 className="text-2xl font-bold">{title}</h1>
            <p className="text-sm text-muted-foreground">{description}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignup && (
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-muted-foreground">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full bg-secondary/50 border border-border rounded-lg pl-10 pr-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 transition-colors"
                    placeholder="Your full name"
                    autoComplete="name"
                    required
                  />
                </div>
              </div>
            )}

            {!isResetPassword && (
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-muted-foreground">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-secondary/50 border border-border rounded-lg pl-10 pr-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 transition-colors"
                    placeholder="you@example.com"
                    autoComplete="email"
                    required
                  />
                </div>
              </div>
            )}

            {!isForgotPassword && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-3">
                  <label className="text-sm font-medium text-muted-foreground">Password</label>
                  {isLogin && (
                    <button
                      type="button"
                      onClick={() => switchMode("forgot")}
                      className="text-xs text-primary hover:text-primary/90 transition-colors"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-secondary/50 border border-border rounded-lg pl-10 pr-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 transition-colors"
                    placeholder={passwordPlaceholder}
                    autoComplete={isLogin ? "current-password" : "new-password"}
                    required
                    minLength={6}
                  />
                </div>
              </div>
            )}

            {isResetPassword && (
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-muted-foreground">Confirm Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full bg-secondary/50 border border-border rounded-lg pl-10 pr-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 transition-colors"
                    placeholder="Repeat your new password"
                    autoComplete="new-password"
                    required
                    minLength={6}
                  />
                </div>
              </div>
            )}

            {isResetPassword && !session && (
              <p className="text-sm text-amber-300">
                Open the password reset link from your email to continue, or request a new link if this one expired.
              </p>
            )}

            <Button
              type="submit"
              disabled={submitDisabled}
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90 glow-primary h-11"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  {submitLabel}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          </form>

          <div className="text-center">
            {(isLogin || isSignup) && (
              <button
                type="button"
                onClick={() => switchMode(isLogin ? "signup" : "login")}
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                {isLogin ? "Don't have an account? " : "Already have an account? "}
                <span className="text-primary font-medium">{isLogin ? "Sign Up" : "Sign In"}</span>
              </button>
            )}

            {isForgotPassword && (
              <button
                type="button"
                onClick={() => switchMode("login")}
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                Remembered your password? <span className="text-primary font-medium">Sign In</span>
              </button>
            )}

            {isResetPassword && !session && (
              <button
                type="button"
                onClick={() => switchMode("forgot")}
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                Need a fresh reset link? <span className="text-primary font-medium">Request One</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Auth;
