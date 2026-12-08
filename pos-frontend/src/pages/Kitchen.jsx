import { useState } from "react";
import { Link } from "react-router-dom";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  getKitchenOrders,
  markKitchenOrderReady,
  markKitchenOrderCompleted,
} from "../https";

import useSessionUser from "../hooks/useSessionUser";

import {
  isPreparing,
  isKitchenReady,
  isKitchenCompleted,
} from "../utils/kitchen";

import {
  formatOrderDate,
  orderNumber,
} from "../utils/orderDisplay";

import Register from "../components/auth/Register";

export default function Kitchen() {
  const [tab, setTab] =
    useState("progress");

  const [
    showRegistration,
    setShowRegistration,
  ] = useState(false);

  const [notice, setNotice] =
    useState("");

  const queryClient =
    useQueryClient();

  const { data: user } =
    useSessionUser();

  const {
    data: orders = [],
    isPending,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["kitchenOrders"],

    queryFn: async () =>
      (
        await getKitchenOrders()
      ).data.data,

    refetchInterval: 5000,

    retry: false,
  });

  const update = useMutation({
    mutationFn: ({
      id,
      status,
    }) =>
      status === "Ready"
        ? markKitchenOrderReady(id)
        : markKitchenOrderCompleted(
            id
          ),

    onSuccess: async (
      _result,
      { status }
    ) => {
      setNotice(
        status === "Ready"
          ? "Order is ready for pickup."
          : "Order picked up and completed."
      );

      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: [
            "kitchenOrders",
          ],
        }),

        queryClient.invalidateQueries({
          queryKey: ["orders"],
        }),
      ]);
    },

    onError: async () => {
      await queryClient.invalidateQueries({
        queryKey: [
          "kitchenOrders",
        ],
      });
    },
  });

  const preparing =
    orders.filter((order) =>
      isPreparing(
        order.orderStatus
      )
    );

  const ready =
    orders.filter((order) =>
      isKitchenReady(
        order.orderStatus
      )
    );

  const completed =
    orders.filter((order) =>
      isKitchenCompleted(
        order.orderStatus
      )
    );

  const visible =
    tab === "progress"
      ? preparing
      : tab === "ready"
      ? ready
      : completed;

  const message =
    error?.response?.data
      ?.message ||
    "Could not load kitchen orders.";

  return (
    <main
      className="
        min-h-screen
        bg-[#161616]
        text-white
        p-6
        md:p-8
      "
    >
      {/* HEADER */}
      <div
        className="
          flex
          flex-wrap
          items-center
          justify-between
          gap-4
          mb-6
        "
      >
        <div>
          <Link
            to="/home"
            className="text-orange-400"
          >
            ← Home
          </Link>

          <h1
            className="
              text-3xl
              font-bold
              mt-2
            "
          >
            Kitchen
          </h1>

          <p
            className="
              text-gray-400
              mt-2
            "
          >
            Move orders from In
            Progress to Ready, then
            Completed when picked up.
          </p>
        </div>

        <div
          className="
            flex
            flex-wrap
            gap-3
          "
        >
          {user?.role ===
            "Admin" && (
            <button
              className="
                border
                border-gray-600
                rounded-lg
                px-4
                py-3
              "
              onClick={() =>
                setShowRegistration(
                  (value) =>
                    !value
                )
              }
            >
              {showRegistration
                ? "Close registration"
                : "Add kitchen employee"}
            </button>
          )}

          <button
            className="
              border
              border-gray-600
              rounded-lg
              px-4
              py-3
            "
            onClick={() =>
              refetch()
            }
          >
            Refresh orders
          </button>
        </div>
      </div>

      {/* REGISTER KITCHEN EMPLOYEE */}
      {showRegistration &&
        user?.role ===
          "Admin" && (
          <section
            className="
              bg-[#262626]
              rounded-xl
              p-6
              max-w-xl
              mb-6
            "
          >
            <h2
              className="
                text-xl
                font-semibold
                mb-4
              "
            >
              Register kitchen
              employee
            </h2>

            <Register
              kitchenOnly
              setIsRegister={
                setShowRegistration
              }
            />
          </section>
        )}

      {/* STATUS TABS */}
      <div
        className="
          flex
          flex-wrap
          gap-3
          mb-6
        "
        aria-label="Kitchen order status"
      >
        <button
          aria-pressed={
            tab === "progress"
          }
          onClick={() =>
            setTab("progress")
          }
          className={`
            px-5
            py-3
            rounded-xl
            ${
              tab === "progress"
                ? "bg-orange-600"
                : "bg-[#262626]"
            }
          `}
        >
          In Progress (
          {isError
            ? "—"
            : preparing.length}
          )
        </button>

        <button
          aria-pressed={
            tab === "ready"
          }
          onClick={() =>
            setTab("ready")
          }
          className={`
            px-5
            py-3
            rounded-xl
            ${
              tab === "ready"
                ? "bg-green-700"
                : "bg-[#262626]"
            }
          `}
        >
          Ready (
          {isError
            ? "—"
            : ready.length}
          )
        </button>

        <button
          aria-pressed={
            tab === "completed"
          }
          onClick={() =>
            setTab("completed")
          }
          className={`
            px-5
            py-3
            rounded-xl
            ${
              tab ===
              "completed"
                ? "bg-blue-700"
                : "bg-[#262626]"
            }
          `}
        >
          Completed (
          {isError
            ? "—"
            : completed.length}
          )
        </button>
      </div>

      {/* SUCCESS */}
      {notice && (
        <p
          role="status"
          className="
            text-green-400
            mb-4
          "
        >
          {notice}
        </p>
      )}

      {/* ERROR */}
      {update.isError && (
        <p
          role="alert"
          className="
            text-red-400
            mb-4
          "
        >
          {update.error.response
            ?.data?.message ||
            "Update failed. Refresh and try again."}
        </p>
      )}

      {/* ORDERS */}
      {isPending ? (
        <p role="status">
          Loading kitchen orders...
        </p>
      ) : isError ? (
        <p
          role="alert"
          className="text-red-400"
        >
          {message}
        </p>
      ) : visible.length === 0 ? (
        <p className="text-gray-400">
          {tab === "progress"
            ? "No orders in progress."
            : tab === "ready"
            ? "No orders ready for pickup."
            : "No completed orders yet."}
        </p>
      ) : (
        <div
          className="
            grid
            grid-cols-1
            md:grid-cols-2
            xl:grid-cols-3
            gap-5
          "
        >
          {visible.map(
            (order) => (
              <article
                key={order._id}
                className="
                  bg-[#262626]
                  rounded-xl
                  border
                  border-gray-700
                  p-5
                "
              >
                {/* ORDER HEADER */}
                <div
                  className="
                    flex
                    justify-between
                    gap-4
                  "
                >
                  <h2
                    className="
                      text-xl
                      font-semibold
                    "
                  >
                    Order #
                    {orderNumber(
                      order
                    )}
                  </h2>

                  <span
                    className={
                      tab ===
                      "progress"
                        ? "text-yellow-400"
                        : "text-green-400"
                    }
                  >
                    {tab ===
                    "progress"
                      ? "In Progress"
                      : tab ===
                        "ready"
                      ? "Ready"
                      : "Completed · Picked up"}
                  </span>
                </div>

                {/* CUSTOMER */}
                <p
                  className="
                    text-gray-300
                    mt-2
                  "
                >
                  {order
                    .customerDetails
                    ?.name ||
                    "Guest"}{" "}
                  ·{" "}
                  {order.table
                    ?.tableNo !=
                  null
                    ? `Table ${order.table.tableNo}`
                    : "No table"}
                </p>

                <p
                  className="
                    text-sm
                    text-gray-400
                    mt-1
                  "
                >
                  {formatOrderDate(
                    order.orderDate ||
                      order.createdAt
                  )}
                </p>

                {/* ITEMS */}
                <ul
                  className="
                    my-5
                    space-y-3
                  "
                >
                  {(order.items ||
                    []).map(
                    (
                      item,
                      index
                    ) => {
                      const note =
                        item.specialInstructions ||
                        item.note ||
                        item.notes ||
                        "";

                      return (
                        <li
                          key={
                            item.id ||
                            item._id ||
                            index
                          }
                          className="
                            bg-[#1f1f1f]
                            border
                            border-[#343434]
                            rounded-lg
                            px-4
                            py-3
                          "
                        >
                          <p className="font-medium">
                            {item.quantity ||
                              1}{" "}
                            ×{" "}
                            {item.name ||
                              "Menu item"}
                          </p>

                          {/* SPECIAL INSTRUCTIONS */}
                          {note && (
                            <div
                              className="
                                mt-2
                                bg-yellow-500/10
                                border
                                border-yellow-500/20
                                rounded-lg
                                px-3
                                py-2
                              "
                            >
                              <p
                                className="
                                  text-yellow-300
                                  text-xs
                                  font-semibold
                                  uppercase
                                "
                              >
                                Special
                                Instructions
                              </p>

                              <p
                                className="
                                  text-yellow-200
                                  text-sm
                                  mt-1
                                "
                              >
                                {note}
                              </p>
                            </div>
                          )}
                        </li>
                      );
                    }
                  )}
                </ul>

                {/* STATUS BUTTON */}
                {tab !==
                  "completed" && (
                  <button
                    disabled={
                      update.isPending
                    }
                    className="
                      w-full
                      bg-green-700
                      hover:bg-green-600
                      rounded-lg
                      p-3
                      font-semibold
                      disabled:opacity-50
                    "
                    onClick={() => {
                      setNotice("");

                      update.mutate({
                        id: order._id,

                        status:
                          tab ===
                          "progress"
                            ? "Ready"
                            : "Completed",
                      });
                    }}
                  >
                    {update.isPending &&
                    update.variables
                      ?.id ===
                      order._id
                      ? "Saving..."
                      : tab ===
                        "progress"
                      ? "Mark ready"
                      : "Mark picked up"}
                  </button>
                )}
              </article>
            )
          )}
        </div>
      )}
    </main>
  );
}