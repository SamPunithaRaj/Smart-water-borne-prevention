import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { Button } from "../ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { Menu, X, MapPin, User, LogOut, LayoutDashboard, Shield, Users } from "lucide-react";

export const Header = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const getDashboardLink = () => {
    if (!user) return "/login";
    switch (user.role) {
      case "admin": return "/admin";
      case "volunteer": return "/volunteer";
      default: return "/dashboard";
    }
  };

  return (
    <header className="glass-header fixed top-0 left-0 right-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2" data-testid="logo-link">
            <div className="w-10 h-10 rounded-lg bg-teal-600 flex items-center justify-center">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <span className="font-bold text-slate-900 text-lg">PHEWS</span>
              <span className="hidden sm:block text-xs text-slate-500">Public Health Early Warning</span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            <Link to="/map" className="text-slate-600 hover:text-teal-600 transition-colors font-medium" data-testid="nav-map">
              Risk Map
            </Link>
            <Link to="/awareness" className="text-slate-600 hover:text-teal-600 transition-colors font-medium" data-testid="nav-awareness">
              Awareness
            </Link>
            <Link to="/chatbot" className="text-slate-600 hover:text-teal-600 transition-colors font-medium" data-testid="nav-chatbot">
              Chatbot
            </Link>
            {user && (
              <Link to="/checkin" className="text-slate-600 hover:text-teal-600 transition-colors font-medium" data-testid="nav-checkin">
                Check-in
              </Link>
            )}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="flex items-center gap-2" data-testid="user-menu-trigger">
                    <div className="w-8 h-8 rounded-full bg-teal-100 flex items-center justify-center">
                      <User className="w-4 h-4 text-teal-600" />
                    </div>
                    <span className="text-slate-700">{user.name}</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem onClick={() => navigate(getDashboardLink())} data-testid="menu-dashboard">
                    <LayoutDashboard className="w-4 h-4 mr-2" />
                    Dashboard
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="text-red-600" data-testid="menu-logout">
                    <LogOut className="w-4 h-4 mr-2" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <>
                <Button variant="ghost" onClick={() => navigate("/login")} data-testid="login-btn">
                  Login
                </Button>
                <Button onClick={() => navigate("/register")} className="bg-teal-600 hover:bg-teal-700" data-testid="register-btn">
                  Register
                </Button>
              </>
            )}
          </div>

          <button
            className="md:hidden p-2 text-slate-600"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            data-testid="mobile-menu-toggle"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-slate-200 animate-fade-in">
            <nav className="flex flex-col gap-2">
              <Link to="/map" className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg" data-testid="mobile-nav-map">
                Risk Map
              </Link>
              <Link to="/awareness" className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg" data-testid="mobile-nav-awareness">
                Awareness
              </Link>
              <Link to="/chatbot" className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg" data-testid="mobile-nav-chatbot">
                Chatbot
              </Link>
              {user && (
                <Link to="/checkin" className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg" data-testid="mobile-nav-checkin">
                  Check-in
                </Link>
              )}
              <div className="border-t border-slate-200 mt-2 pt-2">
                {user ? (
                  <>
                    <Link to={getDashboardLink()} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg flex items-center gap-2" data-testid="mobile-dashboard">
                      <LayoutDashboard className="w-4 h-4" /> Dashboard
                    </Link>
                    <button onClick={handleLogout} className="w-full text-left px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg flex items-center gap-2" data-testid="mobile-logout">
                      <LogOut className="w-4 h-4" /> Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link to="/login" className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg block" data-testid="mobile-login">
                      Login
                    </Link>
                    <Link to="/register" className="px-4 py-2 text-teal-600 hover:bg-teal-50 rounded-lg block" data-testid="mobile-register">
                      Register
                    </Link>
                  </>
                )}
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
