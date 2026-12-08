import React, { useState } from "react";
import {
  useDispatch,
  useSelector,
} from "react-redux";
import { useQuery } from "@tanstack/react-query";

import { menus } from "../../constants";
import { getMenu } from "../../https/index";

import {
  addItems,
  increaseQuantity,
  decreaseQuantity,
} from "../../redux/slices/cartSlice";

import {
  FaMinus,
  FaPlus,
  FaShoppingCart,
} from "react-icons/fa";

const MenuContainer = () => {
  const dispatch = useDispatch();

  const cartItems = useSelector(
    (state) => state.cart
  );

  // ============================================
  // GET NEW CATEGORIES + DISHES FROM DATABASE
  // ============================================

  const {
    data: menuResponse,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["menu"],
    queryFn: getMenu,
    staleTime: 0,
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
  });

  const databaseCategories =
    menuResponse?.data?.data || [];

  // ============================================
  // NORMALIZE DATABASE MENU
  // MongoDB uses _id while old menu uses id
  // ============================================

  const databaseMenus =
    databaseCategories.map((category) => ({
      id: category._id,
      databaseId: category._id,
      name: category.name,

      items: (category.items || []).map(
        (item) => ({
          id: item._id,
          databaseId: item._id,
          name: item.name,
          price: Number(item.price),
          description:
            item.description || "",
        })
      ),
    }));

  // ============================================
  // COMBINE OLD MENU + DATABASE MENU
  // ============================================

  const combinedMenus = menus.map(
    (menu) => ({
      ...menu,
      items: [...(menu.items || [])],
    })
  );

  databaseMenus.forEach(
    (databaseCategory) => {
      const existingCategory =
        combinedMenus.find(
          (menu) =>
            menu.name
              .trim()
              .toLowerCase() ===
            databaseCategory.name
              .trim()
              .toLowerCase()
        );

      // If category already exists in the old menu,
      // add database dishes into that category.
      if (existingCategory) {
        const existingItemNames =
          new Set(
            existingCategory.items.map(
              (item) =>
                item.name
                  .trim()
                  .toLowerCase()
            )
          );

        databaseCategory.items.forEach(
          (item) => {
            if (
              !existingItemNames.has(
                item.name
                  .trim()
                  .toLowerCase()
              )
            ) {
              existingCategory.items.push(
                item
              );
            }
          }
        );

        existingCategory.databaseId =
          databaseCategory.databaseId;

        return;
      }

      // Brand new category
      combinedMenus.push(
        databaseCategory
      );
    }
  );

  // ============================================
  // SELECTED CATEGORY
  // ============================================

  const [selectedId, setSelectedId] =
    useState(menus[0]?.id);

  const selected =
    combinedMenus.find(
      (menu) =>
        String(menu.id) ===
        String(selectedId)
    ) || combinedMenus[0];

  // ============================================
  // CART QUANTITY
  // ============================================

  const updateCartQuantity = (
    item,
    change
  ) => {
    const cartItemId =
      `menu-${item.id}`;

    const existingItem =
      cartItems.find(
        (cartItem) =>
          cartItem.id === cartItemId
      );

    // ADD / INCREASE
    if (change > 0) {
      if (existingItem) {
        if (
          existingItem.quantity >= 9
        ) {
          return;
        }

        dispatch(
          increaseQuantity(
            cartItemId
          )
        );
      } else {
        dispatch(
          addItems({
            id: cartItemId,
            itemId: item.id,
            name: item.name,
            pricePerQuantity:
              Number(item.price),
            quantity: 1,
            price: Number(
              item.price
            ),
            note: "",
          })
        );
      }

      return;
    }

    // DECREASE
    if (
      change < 0 &&
      existingItem
    ) {
      dispatch(
        decreaseQuantity(
          cartItemId
        )
      );
    }
  };

  return (
    <div className="w-full">

      {/* CATEGORIES */}
      <div className="px-6 pt-5">

        <div className="mb-4">
          <h2 className="text-white text-lg font-bold">
            Categories
          </h2>

          {isLoading && (
            <p className="text-[#777] text-xs mt-1">
              Loading menu...
            </p>
          )}

          {isError && (
            <p className="text-red-400 text-xs mt-1">
              Unable to load new menu items.
            </p>
          )}
        </div>

        <div
          className="
            grid
            grid-cols-2
            md:grid-cols-3
            xl:grid-cols-4
            gap-3
          "
        >
          {combinedMenus.map(
            (menu) => {
              const isSelected =
                String(selected?.id) ===
                String(menu.id);

              return (
                <button
                  key={menu.id}
                  onClick={() =>
                    setSelectedId(
                      menu.id
                    )
                  }
                  className={`
                    relative
                    text-left
                    rounded-xl
                    px-4
                    py-4
                    border
                    transition-all
                    duration-200
                    ${
                      isSelected
                        ? "bg-[#fb6100]/10 border-[#fb6100]"
                        : "bg-[#252525] border-[#343434] hover:border-[#555]"
                    }
                  `}
                >
                  <div className="flex items-center justify-between">

                    <div>
                      <h3
                        className={`
                          font-semibold
                          ${
                            isSelected
                              ? "text-[#fb6100]"
                              : "text-white"
                          }
                        `}
                      >
                        {menu.name}
                      </h3>

                      <p className="text-[#777] text-xs mt-1">
                        {menu.items?.length ||
                          0}{" "}
                        items
                      </p>
                    </div>

                    {isSelected && (
                      <div className="w-2.5 h-2.5 bg-[#fb6100] rounded-full" />
                    )}

                  </div>
                </button>
              );
            }
          )}
        </div>
      </div>

      {/* DIVIDER */}
      <div className="border-t border-[#2f2f2f] mt-6" />

      {/* MENU ITEMS */}
      <div className="px-6 py-5">

        <div className="mb-4">
          <h2 className="text-white text-lg font-bold">
            {selected?.name}
          </h2>
        </div>

        {selected?.items?.length ===
          0 && (
          <div
            className="
              bg-[#252525]
              border
              border-[#343434]
              rounded-xl
              p-6
              text-center
            "
          >
            <p className="text-[#ababab]">
              No dishes have been added
              to this category yet.
            </p>
          </div>
        )}

        <div
          className="
            grid
            grid-cols-1
            md:grid-cols-2
            xl:grid-cols-3
            2xl:grid-cols-4
            gap-4
            pb-8
          "
        >
          {selected?.items?.map(
            (item) => {
              const cartItemId =
                `menu-${item.id}`;

              const cartItem =
                cartItems.find(
                  (cartItem) =>
                    cartItem.id ===
                    cartItemId
                );

              const quantity =
                cartItem?.quantity ||
                0;

              return (
                <div
                  key={item.id}
                  onClick={() =>
                    updateCartQuantity(
                      item,
                      1
                    )
                  }
                  className={`
                    bg-[#252525]
                    border
                    rounded-xl
                    p-4
                    cursor-pointer
                    transition-all
                    duration-200
                    hover:-translate-y-0.5
                    ${
                      quantity > 0
                        ? "border-[#fb6100]/60 bg-[#292929]"
                        : "border-[#343434] hover:border-[#fb6100]/40 hover:bg-[#292929]"
                    }
                  `}
                >

                  {/* TOP */}
                  <div className="flex items-start justify-between gap-4">

                    <div>
                      <h3 className="text-white font-semibold text-base">
                        {item.name}
                      </h3>

                      <p className="text-[#777] text-xs mt-1">
                        {selected?.name}
                      </p>

                      {item.description && (
                        <p className="text-[#8f8f8f] text-xs mt-2">
                          {
                            item.description
                          }
                        </p>
                      )}
                    </div>

                    {quantity > 0 && (
                      <div
                        className="
                          flex
                          items-center
                          gap-1.5
                          bg-[#fb6100]/10
                          text-[#fb6100]
                          px-2.5
                          py-1.5
                          rounded-lg
                          text-xs
                          font-semibold
                        "
                      >
                        <FaShoppingCart
                          size={11}
                        />

                        {quantity}
                      </div>
                    )}

                  </div>

                  {/* BOTTOM */}
                  <div className="flex items-end justify-between mt-7">

                    <div>
                      <p className="text-[#777] text-xs">
                        Price
                      </p>

                      <p className="text-white text-xl font-bold mt-1">
                        $
                        {Number(
                          item.price
                        ).toFixed(2)}
                      </p>
                    </div>

                    {quantity === 0 ? (
                      <div
                        className="
                          bg-[#fb6100]/10
                          text-[#fb6100]
                          px-3
                          py-2
                          rounded-lg
                          text-xs
                          font-semibold
                        "
                      >
                        Tap to add
                      </div>
                    ) : (
                      <div
                        className="
                          flex
                          items-center
                          gap-2
                          bg-[#1c1c1c]
                          border
                          border-[#343434]
                          rounded-lg
                          p-1
                        "
                      >

                        <button
                          onClick={(e) => {
                            e.stopPropagation();

                            updateCartQuantity(
                              item,
                              -1
                            );
                          }}
                          className="
                            w-8
                            h-8
                            flex
                            items-center
                            justify-center
                            rounded-md
                            text-[#ababab]
                            hover:text-white
                            hover:bg-[#343434]
                            transition
                          "
                        >
                          <FaMinus
                            size={10}
                          />
                        </button>

                        <span
                          className="
                            w-7
                            text-center
                            text-white
                            text-sm
                            font-semibold
                          "
                        >
                          {quantity}
                        </span>

                        <button
                          onClick={(e) => {
                            e.stopPropagation();

                            updateCartQuantity(
                              item,
                              1
                            );
                          }}
                          className="
                            w-8
                            h-8
                            flex
                            items-center
                            justify-center
                            rounded-md
                            bg-[#fb6100]
                            text-white
                            hover:bg-[#e55700]
                            transition
                          "
                        >
                          <FaPlus
                            size={10}
                          />
                        </button>

                      </div>
                    )}

                  </div>

                </div>
              );
            }
          )}
        </div>

      </div>

    </div>
  );
};

export default MenuContainer;