import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const nav = useNavigate();

  return (
    <nav className="bg-white border-b shadow-sm">
      <div className="container mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="font-semibold text-lg text-slate-800">
          Taskify
        </Link>

        <div className="flex items-center gap-4">
          {user ? (
            <>
              <div className="text-sm text-slate-600 hidden sm:block">
                Hi, {user.name}
              </div>
              <button
                onClick={() => {
                  logout();
                  nav("/login");
                }}
                className="px-3 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-sm"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="px-3 py-1 rounded-md bg-blue-600 text-white text-sm"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="px-3 py-1 rounded-md border text-sm"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
