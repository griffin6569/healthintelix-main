import { useEffect, useState } from "react";
import { Bell, Menu, X, LogIn, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useLocation, useNavigate } from "react-router-dom";
import AppLogo from "@/components/AppLogo";

const navItems = [
  { label: "Dashboard", href: "#dashboard" },
  { label: "Report", href: "#report" },
  { label: "Outbreak Map", href: "#map" },
  { label: "Alerts", href: "#alerts" },
  { label: "Intelligence", href: "/intelligence", isRoute: true },
];

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const { user, isAdmin, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const scrollToSection = (hash: string) => {
    const target = document.querySelector(hash);
    if (!target) return;

    const top = target.getBoundingClientRect().top + window.scrollY - 88;
    window.scrollTo({ top, behavior: "smooth" });
  };

  useEffect(() => {
    if (!location.hash) return;

    const timeout = window.setTimeout(() => {
      scrollToSection(location.hash);
    }, 80);

    return () => window.clearTimeout(timeout);
  }, [location.hash, location.pathname]);

  const handleSectionNavigation = (hash: string) => {
    setOpen(false);

    if (location.pathname === "/") {
      window.history.replaceState(null, "", hash);
      scrollToSection(hash);
      return;
    }

    navigate(`/${hash}`);
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border bg-background/80 backdrop-blur-xl">
      <div className="container flex h-16 items-center justify-between">
        <div className="flex items-center gap-2">
          <AppLogo size="sm" />
        </div>

        <div className="hidden md:flex items-center gap-1">
          {navItems.map((item) =>
            item.isRoute ? (
              <button
                key={item.label}
                onClick={() => navigate(item.href)}
                className="px-3 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors rounded-md hover:bg-secondary"
              >
                {item.label}
              </button>
            ) : (
              <button
                key={item.label}
                type="button"
                onClick={() => handleSectionNavigation(item.href)}
                className="px-3 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors rounded-md hover:bg-secondary"
              >
                {item.label}
              </button>
            )
          )}
          {isAdmin && (
            <>
              <button
                onClick={() => navigate("/admin")}
                className="px-3 py-2 text-sm text-primary hover:text-primary/80 transition-colors rounded-md hover:bg-primary/10 font-medium"
              >
                Admin
              </button>
              <button
                onClick={() => navigate("/admin/intelligence")}
                className="px-3 py-2 text-sm text-primary hover:text-primary/80 transition-colors rounded-md hover:bg-primary/10 font-medium"
              >
                Intel Verify
              </button>
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="relative">
            <Bell className="h-4 w-4" />
            <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-destructive animate-pulse" />
          </Button>

          {user ? (
            <>
              <Button size="sm" variant="ghost" className="hidden sm:flex text-muted-foreground text-xs">
                {user.email}
              </Button>
              <Button size="sm" variant="outline" onClick={signOut} className="hidden sm:flex">
                <LogOut className="h-4 w-4 mr-1" />
                Sign Out
              </Button>
            </>
          ) : (
            <Button
              size="sm"
              className="hidden sm:flex bg-primary text-primary-foreground hover:bg-primary/90"
              onClick={() => navigate("/auth")}
            >
              <LogIn className="h-4 w-4 mr-1" />
              Sign In
            </Button>
          )}

          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setOpen(!open)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t border-border bg-background/95 backdrop-blur-xl">
          {navItems.map((item) =>
            item.isRoute ? (
              <button
                key={item.label}
                onClick={() => { setOpen(false); navigate(item.href); }}
                className="block w-full text-left px-6 py-3 text-sm text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
              >
                {item.label}
              </button>
            ) : (
              <button
                key={item.label}
                type="button"
                onClick={() => handleSectionNavigation(item.href)}
                className="block px-6 py-3 text-sm text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
              >
                {item.label}
              </button>
            )
          )}
          {isAdmin && (
            <>
              <button
                onClick={() => { setOpen(false); navigate("/admin"); }}
                className="block w-full text-left px-6 py-3 text-sm text-primary hover:bg-primary/10 transition-colors"
              >
                Admin Dashboard
              </button>
              <button
                onClick={() => { setOpen(false); navigate("/admin/intelligence"); }}
                className="block w-full text-left px-6 py-3 text-sm text-primary hover:bg-primary/10 transition-colors"
              >
                Intel Verification
              </button>
            </>
          )}
          {user ? (
            <button
              onClick={() => { setOpen(false); signOut(); }}
              className="block w-full text-left px-6 py-3 text-sm text-destructive hover:bg-destructive/10 transition-colors"
            >
              Sign Out
            </button>
          ) : (
            <button
              onClick={() => { setOpen(false); navigate("/auth"); }}
              className="block w-full text-left px-6 py-3 text-sm text-primary hover:bg-primary/10 transition-colors"
            >
              Sign In
            </button>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
