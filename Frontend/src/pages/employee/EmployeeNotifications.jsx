import React, { useEffect, useState } from "react";
import { Bell } from "lucide-react";

const EmployeeNotifications = () => {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const res = await fetch(
          "http://localhost:3000/api/notifications/mine",
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );

        const data = await res.json();
        setNotifications(data.notifications || []);
      } catch (err) {
        console.error("Error fetching notifications:", err);
      }
    };

    fetchNotifications();
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <h1 className="text-3xl font-bold mb-6">
        Notifications
      </h1>

      <div className="space-y-4">
        {notifications.length === 0 ? (
          <div className="bg-white p-6 rounded-xl shadow">
            No notifications available.
          </div>
        ) : (
          notifications.map((notification) => (
            <div
              key={notification._id}
              className="bg-white p-5 rounded-xl shadow border flex gap-4"
            >
              <div className="bg-blue-100 p-3 rounded-full h-fit">
                <Bell className="text-blue-600 w-6 h-6" />
              </div>

              <div className="flex-1">
                <h2 className="text-lg font-semibold">
                  {notification.title}
                </h2>

                <p className="text-gray-600 mt-1">
                  {notification.message}
                </p>

                <div className="flex justify-between items-center mt-3">
                  <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-sm">
                    {notification.type}
                  </span>

                  <span className="text-sm text-gray-500">
                    {new Date(notification.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default EmployeeNotifications;
