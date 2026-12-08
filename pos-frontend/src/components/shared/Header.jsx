import { useEffect, useRef, useState } from "react";

import {
  FaBell,
  FaUserCircle,
  FaUtensils,
  FaSignOutAlt,
  FaCheckCircle,
  FaClock,
  FaCreditCard,
} from "react-icons/fa";

import {
  MdDashboard,
  MdTableRestaurant,
} from "react-icons/md";

import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";

import api from "../../https";

const Header = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const notificationRef = useRef(null);

  const [userData, setUserData] =
    useState(null);

  const [loggingOut, setLoggingOut] =
    useState(false);

  const [
    notificationsOpen,
    setNotificationsOpen,
  ] = useState(false);

  const [
    notifications,
    setNotifications,
  ] = useState([]);

  const [
    notificationsLoading,
    setNotificationsLoading,
  ] = useState(true);

  // ==============================
  // GET LOGGED-IN USER
  // ==============================
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response =
          await api.get("/api/user");

        const user =
          response.data?.data?.user ||
          response.data?.user ||
          response.data?.data ||
          response.data;

        if (
          user &&
          typeof user === "object"
        ) {
          setUserData(user);
        } else {
          setUserData(null);
        }
      } catch (error) {
        console.error(
          "Error getting user:",
          error
        );

        setUserData(null);
      }
    };

    fetchUser();
  }, []);

  // ==============================
  // BUILD NOTIFICATIONS
  // ==============================
  const buildNotifications = (
    orders,
    tables
  ) => {
    const alerts = [];

    // READY ORDERS
    orders
      .filter(
        (order) =>
          String(
            order?.orderStatus || ""
          ).toLowerCase() === "ready"
      )
      .forEach((order) => {
        alerts.push({
          id: `ready-${order._id}`,
          title: "Order Ready",
          message: `${
            order.customerDetails
              ?.name || "Customer"
          }'s order is ready to serve.`,
          icon: "ready",
          route: "/orders",
        });
      });

    // DELAYED ORDERS
    orders
      .filter((order) => {
        const status =
          String(
            order?.orderStatus || ""
          ).toLowerCase();

        const inProgress =
          status === "in progress" ||
          status === "in-progress" ||
          status === "inprogress";

        if (!inProgress) {
          return false;
        }

        const dateValue =
          order.createdAt ||
          order.orderDate;

        if (!dateValue) {
          return false;
        }

        const orderTime =
          new Date(
            dateValue
          ).getTime();

        if (
          Number.isNaN(orderTime)
        ) {
          return false;
        }

        const minutes =
          (Date.now() -
            orderTime) /
          60000;

        return minutes >= 15;
      })
      .forEach((order) => {
        const dateValue =
          order.createdAt ||
          order.orderDate;

        const minutes =
          Math.floor(
            (Date.now() -
              new Date(
                dateValue
              ).getTime()) /
              60000
          );

        alerts.push({
          id: `delay-${order._id}`,
          title: "Delayed Order",
          message: `${
            order.customerDetails
              ?.name || "Customer"
          }'s order has been in progress for ${minutes} minutes.`,
          icon: "clock",
          route: "/orders",
        });
      });

    // FAILED PAYMENTS
    orders
      .filter(
        (order) =>
          String(
            order?.paymentStatus ||
              ""
          ).toLowerCase() ===
          "failed"
      )
      .forEach((order) => {
        alerts.push({
          id: `payment-${order._id}`,
          title: "Payment Failed",
          message: `Payment failed for ${
            order.customerDetails
              ?.name || "an order"
          }.`,
          icon: "payment",
          route: "/orders",
        });
      });

    // NO AVAILABLE TABLES
    if (tables.length > 0) {
      const availableTables =
        tables.filter(
          (table) =>
            String(
              table?.status || ""
            ).toLowerCase() ===
            "available"
        );

      if (
        availableTables.length === 0
      ) {
        alerts.push({
          id: "no-tables",
          title:
            "No Tables Available",
          message:
            "All restaurant tables are currently booked.",
          icon: "table",
          route: "/tables",
        });
      }
    }

    return alerts;
  };

  // ==============================
  // LOAD NOTIFICATIONS
  // ==============================
  useEffect(() => {
    let isMounted = true;

    const fetchNotifications =
      async () => {
        try {
          const [
            ordersResponse,
            tablesResponse,
          ] = await Promise.all([
            api.get("/api/order"),
            api.get("/api/table/"),
          ]);

          const orders =
            Array.isArray(
              ordersResponse.data
                ?.data
            )
              ? ordersResponse.data
                  .data
              : [];

          const tables =
            Array.isArray(
              tablesResponse.data
                ?.data
            )
              ? tablesResponse.data
                  .data
              : [];

          if (isMounted) {
            setNotifications(
              buildNotifications(
                orders,
                tables
              )
            );
          }
        } catch (error) {
          console.error(
            "Error loading notifications:",
            error
          );

          if (isMounted) {
            setNotifications([]);
          }
        } finally {
          if (isMounted) {
            setNotificationsLoading(
              false
            );
          }
        }
      };

    fetchNotifications();

    const interval =
      setInterval(
        fetchNotifications,
        10000
      );

    return () => {
      isMounted = false;

      clearInterval(interval);
    };
  }, []);

  // ==============================
  // CLOSE DROPDOWN OUTSIDE
  // ==============================
  useEffect(() => {
    const handleOutsideClick = (
      event
    ) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(
          event.target
        )
      ) {
        setNotificationsOpen(
          false
        );
      }
    };

    document.addEventListener(
      "mousedown",
      handleOutsideClick
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleOutsideClick
      );
    };
  }, []);

  // ==============================
  // CHECK ADMIN
  // ==============================
  const isAdmin =
    String(
      userData?.role || ""
    ).toLowerCase() === "admin";

  // ==============================
  // NOTIFICATION ICON
  // ==============================
  const renderNotificationIcon = (
    type
  ) => {
    if (type === "ready") {
      return (
        <FaCheckCircle className="text-green-400" />
      );
    }

    if (type === "clock") {
      return (
        <FaClock className="text-yellow-400" />
      );
    }

    if (type === "payment") {
      return (
        <FaCreditCard className="text-red-400" />
      );
    }

    return (
      <MdTableRestaurant className="text-[#fb6100]" />
    );
  };

  // ==============================
  // LOGOUT
  // ==============================
  const handleLogout = async () => {
    try {
      setLoggingOut(true);

      await api.post(
        "/api/user/logout"
      );

      setUserData(null);

      queryClient.clear();

      navigate("/auth", {
        replace: true,
      });
    } catch (error) {
      console.error(
        "Logout error:",
        error
      );

      alert(
        "Could not log out."
      );
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <header
      className="
        flex
        items-center
        justify-between
        py-4
        px-8
        bg-[#1a1a1a]
        border-b
        border-[#2f2f2f]
        relative
        z-50
      "
    >
      {/* LOGO */}
      <div
        onClick={() =>
          navigate("/home")
        }
        className="
          flex
          items-center
          gap-3
          cursor-pointer
        "
      >
        <FaUtensils className="text-[#f5f5f5] text-2xl" />

        <h1 className="text-xl font-bold text-[#f5f5f5]">
          OrderNest
        </h1>
      </div>

      {/* RIGHT SIDE */}
      <div className="flex items-center gap-4">

        {/* ADMIN DASHBOARD */}
        {isAdmin && (
          <button
            onClick={() =>
              navigate(
                "/dashboard"
              )
            }
            className="
              bg-[#1f1f1f]
              border
              border-[#2f2f2f]
              rounded-[15px]
              p-3
              cursor-pointer
              hover:bg-[#2a2a2a]
              hover:border-[#fb6100]/50
              transition
            "
            title="Admin Dashboard"
          >
            <MdDashboard className="text-[#f5f5f5] text-xl" />
          </button>
        )}

        {/* NOTIFICATIONS */}
        <div
          ref={notificationRef}
          className="relative"
        >
          <button
            onClick={() =>
              setNotificationsOpen(
                (open) => !open
              )
            }
            className="
              relative
              bg-[#1f1f1f]
              border
              border-[#2f2f2f]
              rounded-[15px]
              p-3
              cursor-pointer
              hover:bg-[#2a2a2a]
              hover:border-[#fb6100]/50
              transition
            "
            title="Notifications"
          >
            <FaBell className="text-[#f5f5f5] text-xl" />

            {notifications.length >
              0 && (
              <span
                className="
                  absolute
                  -top-2
                  -right-2
                  min-w-[20px]
                  h-5
                  px-1
                  bg-red-500
                  text-white
                  text-[10px]
                  font-bold
                  rounded-full
                  flex
                  items-center
                  justify-center
                  border-2
                  border-[#1a1a1a]
                "
              >
                {notifications.length >
                9
                  ? "9+"
                  : notifications.length}
              </span>
            )}
          </button>

          {/* NOTIFICATION DROPDOWN */}
          {notificationsOpen && (
            <div
              className="
                absolute
                right-0
                top-[58px]
                w-[380px]
                bg-[#1f1f1f]
                border
                border-[#343434]
                rounded-2xl
                shadow-2xl
                overflow-hidden
                z-[200]
              "
            >
              <div
                className="
                  px-5
                  py-4
                  border-b
                  border-[#343434]
                "
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-white font-bold">
                      Notifications
                    </h2>

                    <p className="text-[#777] text-xs mt-1">
                      Important restaurant alerts
                    </p>
                  </div>

                  {notifications.length >
                    0 && (
                    <span
                      className="
                        bg-[#fb6100]/10
                        text-[#fb6100]
                        text-xs
                        font-semibold
                        px-2.5
                        py-1
                        rounded-lg
                      "
                    >
                      {
                        notifications.length
                      }{" "}
                      active
                    </span>
                  )}
                </div>
              </div>

              <div
                className="
                  max-h-[400px]
                  overflow-y-auto
                "
              >
                {notificationsLoading ? (
                  <div className="py-10 text-center">
                    <p className="text-[#8f8f8f] text-sm">
                      Loading notifications...
                    </p>
                  </div>
                ) : notifications.length ===
                  0 ? (
                  <div className="py-10 px-5 text-center">

                    <div
                      className="
                        w-12
                        h-12
                        rounded-full
                        bg-green-500/10
                        flex
                        items-center
                        justify-center
                        mx-auto
                      "
                    >
                      <FaCheckCircle className="text-green-400 text-xl" />
                    </div>

                    <h3 className="text-white font-semibold mt-3">
                      Everything looks good
                    </h3>

                    <p className="text-[#777] text-sm mt-1">
                      No important
                      notifications right
                      now.
                    </p>

                  </div>
                ) : (
                  notifications.map(
                    (
                      notification
                    ) => (
                      <button
                        key={
                          notification.id
                        }
                        onClick={() => {
                          setNotificationsOpen(
                            false
                          );

                          navigate(
                            notification.route
                          );
                        }}
                        className="
                          w-full
                          flex
                          items-start
                          gap-3
                          px-5
                          py-4
                          text-left
                          border-b
                          border-[#2f2f2f]
                          hover:bg-[#292929]
                          transition
                          last:border-b-0
                        "
                      >
                        <div
                          className="
                            w-10
                            h-10
                            min-w-[40px]
                            rounded-xl
                            bg-[#252525]
                            flex
                            items-center
                            justify-center
                            text-lg
                          "
                        >
                          {renderNotificationIcon(
                            notification.icon
                          )}
                        </div>

                        <div>
                          <h3 className="text-white text-sm font-semibold">
                            {
                              notification.title
                            }
                          </h3>

                          <p className="text-[#8f8f8f] text-xs mt-1 leading-5">
                            {
                              notification.message
                            }
                          </p>
                        </div>

                      </button>
                    )
                  )
                )}
              </div>

              <div
                className="
                  px-5
                  py-3
                  border-t
                  border-[#343434]
                  bg-[#1c1c1c]
                "
              >
                <p className="text-[#666] text-[11px] text-center">
                  Updates every 10
                  seconds
                </p>
              </div>
            </div>
          )}
        </div>

        {/* USER DETAILS */}
        <div className="flex items-center gap-3">

          <FaUserCircle className="text-[#f5f5f5] text-4xl" />

          <div className="flex flex-col items-start">

            <h1 className="text-md text-[#f5f5f5] font-semibold">
              {userData?.name ||
                "User"}
            </h1>

            <p className="text-xs text-[#ababab] font-medium capitalize">
              {userData?.role ||
                "Employee"}
            </p>

          </div>
        </div>

        {/* LOGOUT */}
        <button
          onClick={handleLogout}
          disabled={loggingOut}
          className="
            flex
            items-center
            gap-2
            bg-[#252525]
            border
            border-[#343434]
            text-[#ababab]
            px-3
            py-2.5
            rounded-xl
            text-sm
            font-semibold
            hover:text-white
            hover:border-red-500/60
            hover:bg-red-500/10
            disabled:opacity-50
            disabled:cursor-not-allowed
            transition
          "
          title="Logout"
        >
          <FaSignOutAlt />

          {loggingOut
            ? "Logging out..."
            : "Logout"}
        </button>

      </div>
    </header>
  );
};

export default Header;