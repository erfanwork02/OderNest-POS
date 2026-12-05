import { useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation } from "react-router-dom";
import { getTotalPrice } from "../../redux/slices/cartSlice";
import Invoice from "../invoice/invoice";

import {
  FaMoneyBillWave,
  FaPrint,
  FaCheckCircle,
} from "react-icons/fa";

import { useQueryClient } from "@tanstack/react-query";

import {
  addOrder,
  updateTable,
} from "../../https/index";

import { removeAllItems } from "../../redux/slices/cartSlice";
import { removeCustomer } from "../../redux/slices/customerSlice";

import {
  createOrderData,
  placeTableOrder,
} from "../../utils/orderFlow";

const Bill = () => {
  const dispatch = useDispatch();
  const queryClient = useQueryClient();
  const location = useLocation();

  const quickOrder =
    location.state?.quickOrder === true;

  const customerData = useSelector(
    (state) => state.customer
  );

  const cartData = useSelector(
    (state) => state.cart
  );

  const total = useSelector(getTotalPrice);

  const savedOrderRef = useRef(null);
  const savedPaymentMethodRef = useRef(null);
  const submittingRef = useRef(false);

  const [paymentMethod, setPaymentMethod] =
    useState();

  const [showInvoice, setShowInvoice] =
    useState(false);

  const [orderInfo, setOrderInfo] =
    useState(null);

  const [isProcessing, setIsProcessing] =
    useState(false);

  // Calculate tax
  const taxRate = 6.625;

  const tax =
    (total * taxRate) / 100;

  const totalPriceWithTax =
    total + tax;

  // Refresh frontend data after order
  const refreshData = async () => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: ["orders"],
      }),

      queryClient.invalidateQueries({
        queryKey: ["tables"],
      }),

      queryClient.invalidateQueries({
        queryKey: ["admin-dashboard"],
      }),
    ]);
  };

  // Clear order after successful checkout
  const clearOrder = () => {
    savedOrderRef.current = null;

    savedPaymentMethodRef.current =
      null;

    dispatch(removeAllItems());

    dispatch(removeCustomer());
  };

  // CASH ORDER
  const handleCashOrder = async () => {
    if (
      savedOrderRef.current &&
      savedPaymentMethodRef.current !== "cash"
    ) {
      alert(
        "This order was already saved with another payment method."
      );

      return;
    }

    const baseOrderData =
      savedOrderRef.current
        ? null
        : createOrderData(
            customerData,
            cartData,
            total,
            taxRate,
            paymentMethod,
            quickOrder
          );

    const orderData =
      baseOrderData
        ? {
            ...baseOrderData,

            paymentMethod: "cash",

            paymentStatus: "paid",

            paidAt:
              new Date().toISOString(),
          }
        : null;

    await placeTableOrder({
      orderData,

      savedOrder:
        savedOrderRef.current,

      addOrder,

      updateTable,

      onCreated: (order) => {
        savedOrderRef.current =
          order;

        savedPaymentMethodRef.current =
          "cash";
      },
    });

    setOrderInfo(
      savedOrderRef.current
    );

    setShowInvoice(true);

    clearOrder();

    await refreshData();

    alert(
      "Cash order placed successfully."
    );
  };

  // PLACE ORDER
  const handlePlaceOrder = async () => {
    if (submittingRef.current) {
      return;
    }

    if (!paymentMethod) {
      alert(
        "Please select a payment method"
      );

      return;
    }

    if (totalPriceWithTax <= 0) {
      alert(
        "Please add items to the order first."
      );

      return;
    }

    submittingRef.current = true;

    setIsProcessing(true);

    try {
      if (
        paymentMethod === "cash"
      ) {
        await handleCashOrder();
      }
    } catch (error) {
      console.error(
        "Order error:",
        error
      );

      const message =
        error.response?.data?.message ||
        error.message ||
        "Something went wrong.";

      if (
        savedOrderRef.current
      ) {
        alert(
          `Order was saved, but table booking failed: ${message}. Try placing the order again to finish booking the table.`
        );
      } else {
        alert(message);
      }
    } finally {
      submittingRef.current = false;

      setIsProcessing(false);
    }
  };

  return (
    <div className="p-5">
      {/* BILL */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <p className="text-[#ababab] text-sm">
            Items (
            {cartData.reduce(
              (count, item) =>
                count +
                item.quantity,
              0
            )}
            )
          </p>

          <p className="text-white text-sm font-semibold">
            ${total.toFixed(2)}
          </p>
        </div>

        <div className="flex items-center justify-between">
          <p className="text-[#ababab] text-sm">
            Tax (6.625%)
          </p>

          <p className="text-white text-sm font-semibold">
            ${tax.toFixed(2)}
          </p>
        </div>

        {/* TOTAL */}
        <div className="border-t border-[#343434] pt-4 mt-4">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-[#777] text-xs">
                Total Amount
              </p>

              <p className="text-white text-2xl font-bold mt-1">
                $
                {totalPriceWithTax.toFixed(
                  2
                )}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* PAYMENT */}
      <div className="mt-5">
        <button
          onClick={() =>
            setPaymentMethod(
              "cash"
            )
          }
          className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl border font-semibold transition-all ${
            paymentMethod ===
            "cash"
              ? "bg-[#fb6100]/10 border-[#fb6100] text-[#fb6100]"
              : "bg-[#252525] border-[#343434] text-[#ababab]"
          }`}
        >
          <FaMoneyBillWave />

          Cash
        </button>
      </div>

      {/* ACTIONS */}
      <div className="grid grid-cols-2 gap-3 mt-5">
        {/* PRINT */}
        <button
          className="
            flex
            items-center
            justify-center
            gap-2
            bg-[#252525]
            border
            border-[#343434]
            text-white
            py-3
            rounded-xl
            font-semibold
            hover:bg-[#303030]
            transition
          "
        >
          <FaPrint />

          Print Receipt
        </button>

        {/* PLACE ORDER */}
        <button
          onClick={
            handlePlaceOrder
          }
          disabled={
            isProcessing
          }
          className={`
            flex
            items-center
            justify-center
            gap-2
            text-white
            py-3
            rounded-xl
            font-semibold
            transition
            ${
              isProcessing
                ? "bg-[#777] cursor-not-allowed"
                : "bg-[#fb6100] hover:bg-[#e55700]"
            }
          `}
        >
          <FaCheckCircle />

          {isProcessing
            ? "Processing..."
            : "Place Order"}
        </button>
      </div>

      {showInvoice &&
        orderInfo && (
          <Invoice
            orderInfo={
              orderInfo
            }
            setShowInvoice={
              setShowInvoice
            }
          />
        )}
    </div>
  );
};

export default Bill;