import { useState, useEffect, useCallback } from "react";
import { Outlet } from "react-router";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import { notificationService } from "../../api/notificationService";

const MainLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  const refreshUnreadCount = useCallback(async () => {
    try {
      const res = await notificationService.listNotifications(true);
      setUnreadNotifications(res.data.unreadCount || 0);
    } catch (err) {
      console.error("Failed to load notification count", err);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const syncCount = async () => {
      try {
        const res = await notificationService.listNotifications(true);
        if (active) {
          setUnreadNotifications(res.data.unreadCount || 0);
        }
      } catch (err) {
        console.error("Failed to load notification count", err);
      }
    };

    syncCount();
    const interval = setInterval(syncCount, 20000);
    window.addEventListener("app:refresh", refreshUnreadCount);
    return () => {
      active = false;
      clearInterval(interval);
      window.removeEventListener("app:refresh", refreshUnreadCount);
    };
  }, [refreshUnreadCount]);

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        unreadCount={unreadNotifications}
      />
      <div className="flex-1 flex flex-col min-w-0 md:pl-64">
        <Navbar
          onMenuClick={() => setSidebarOpen(true)}
          unreadCount={unreadNotifications}
        />
        <main className="flex-1 p-4 sm:p-6 max-w-5xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
