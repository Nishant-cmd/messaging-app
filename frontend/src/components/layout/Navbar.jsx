import { Link } from "react-router";
import { useAuth } from "../../hooks/useAuth";

const Navbar = ({ onMenuClick, unreadCount = 0 }) => {
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-20 bg-white border-b border-gray-200">
      <div className="flex items-center justify-between px-4 sm:px-6 py-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onMenuClick}
            className="md:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100 cursor-pointer"
            aria-label="Open menu"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </button>
          <Link
            to="/home"
            className="md:hidden flex items-center gap-2 text-gray-900 font-semibold text-base"
          >
            <span className="w-7 h-7 rounded-lg bg-primary-500 flex items-center justify-center text-white text-sm font-bold">
              M
            </span>
            <span>Messenger</span>
          </Link>
        </div>

        <div className="flex items-center gap-4">
          <Link
            to="/home/notifications"
            className="relative px-2.5 py-1.5 rounded-lg text-sm text-gray-600 hover:bg-gray-100 transition-colors flex items-center gap-1.5"
            title="Notifications"
          >
            <span>Notifications</span>
            {unreadCount > 0 && (
              <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 text-xs font-semibold rounded-full bg-primary-500 text-white">
                {unreadCount}
              </span>
            )}
          </Link>

          <Link
            to="/home/profile"
            className="flex items-center gap-2.5 px-2 py-1 rounded-lg hover:bg-gray-100 transition-colors"
            title="Profile settings"
          >
            <span className="hidden sm:block text-sm font-medium text-gray-700">
              {user?.username || "User"}
            </span>
            <div className="w-8 h-8 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-xs font-bold">
              {String(user?.username || "U").charAt(0).toUpperCase()}
            </div>
          </Link>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
