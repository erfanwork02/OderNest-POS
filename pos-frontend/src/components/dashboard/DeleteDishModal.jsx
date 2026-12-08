import {
  useEffect,
  useState,
} from "react";

import {
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { IoMdClose } from "react-icons/io";
import { MdDelete } from "react-icons/md";
import { enqueueSnackbar } from "notistack";

import {
  getMenu,
  deleteDish,
} from "../../https";

const DeleteDishModal = ({
  setIsDeleteDishModalOpen,
}) => {
  const queryClient =
    useQueryClient();

  const [
    selectedCategoryId,
    setSelectedCategoryId,
  ] = useState("");

  const {
    data: menuResponse,
    isLoading,
  } = useQuery({
    queryKey: ["menu"],
    queryFn: getMenu,
  });

  const categories =
    menuResponse?.data?.data || [];

  useEffect(() => {
    if (
      categories.length > 0 &&
      !selectedCategoryId
    ) {
      setSelectedCategoryId(
        categories[0]._id
      );
    }
  }, [
    categories,
    selectedCategoryId,
  ]);

  const selectedCategory =
    categories.find(
      (category) =>
        category._id ===
        selectedCategoryId
    );

  const dishes =
    selectedCategory?.items || [];

  const handleDelete = async (
    dish
  ) => {
    const confirmed =
      window.confirm(
        `Delete "${dish.name}"?`
      );

    if (!confirmed) return;

    try {
      await deleteDish({
        categoryId:
          selectedCategoryId,
        dishId: dish._id,
      });

      enqueueSnackbar(
        `${dish.name} deleted successfully.`,
        {
          variant: "success",
        }
      );

      await queryClient.invalidateQueries({
        queryKey: ["menu"],
      });

      await queryClient.invalidateQueries({
        queryKey: [
          "admin-dashboard",
        ],
      });
    } catch (error) {
      enqueueSnackbar(
        error?.response?.data
          ?.message ||
          "Failed to delete dish.",
        {
          variant: "error",
        }
      );
    }
  };

  return (
    <div
      className="
        fixed
        inset-0
        bg-black/70
        flex
        items-center
        justify-center
        z-[100]
        px-4
      "
    >
      <div
        className="
          bg-[#1f1f1f]
          border
          border-[#343434]
          rounded-2xl
          w-full
          max-w-lg
          max-h-[700px]
          overflow-hidden
        "
      >
        <div
          className="
            flex
            items-center
            justify-between
            px-6
            py-5
            border-b
            border-[#343434]
          "
        >
          <div>
            <h2 className="text-white text-xl font-bold">
              Delete Dish
            </h2>

            <p className="text-[#8f8f8f] text-sm mt-1">
              Select a category and dish
            </p>
          </div>

          <button
            onClick={() =>
              setIsDeleteDishModalOpen(
                false
              )
            }
            className="
              text-[#ababab]
              hover:text-white
            "
          >
            <IoMdClose size={24} />
          </button>
        </div>

        <div className="p-5">

          <label className="text-[#ababab] text-sm">
            Category
          </label>

          <select
            value={
              selectedCategoryId
            }
            onChange={(e) =>
              setSelectedCategoryId(
                e.target.value
              )
            }
            className="
              w-full
              mt-2
              mb-5
              bg-[#252525]
              border
              border-[#343434]
              text-white
              px-4
              py-3
              rounded-xl
              outline-none
              focus:border-[#fb6100]
            "
          >
            {categories.map(
              (category) => (
                <option
                  key={
                    category._id
                  }
                  value={
                    category._id
                  }
                >
                  {category.name}
                </option>
              )
            )}
          </select>

          <div
            className="
              max-h-[430px]
              overflow-y-auto
              space-y-3
            "
          >
            {isLoading ? (
              <p className="text-[#ababab] text-center py-10">
                Loading dishes...
              </p>
            ) : categories.length ===
              0 ? (
              <p className="text-[#ababab] text-center py-10">
                No categories found.
              </p>
            ) : dishes.length ===
              0 ? (
              <p className="text-[#ababab] text-center py-10">
                No dishes in this
                category.
              </p>
            ) : (
              dishes.map(
                (dish) => (
                  <div
                    key={dish._id}
                    className="
                      flex
                      items-center
                      justify-between
                      bg-[#252525]
                      border
                      border-[#343434]
                      rounded-xl
                      px-4
                      py-4
                    "
                  >
                    <div>
                      <h3 className="text-white font-semibold">
                        {
                          dish.name
                        }
                      </h3>

                      <p className="text-[#8f8f8f] text-sm mt-1">
                        $
                        {Number(
                          dish.price
                        ).toFixed(2)}
                      </p>
                    </div>

                    <button
                      onClick={() =>
                        handleDelete(
                          dish
                        )
                      }
                      className="
                        flex
                        items-center
                        gap-2
                        px-4
                        py-2
                        rounded-lg
                        text-sm
                        font-semibold
                        bg-red-500/10
                        text-red-400
                        hover:bg-red-500
                        hover:text-white
                        transition
                      "
                    >
                      <MdDelete
                        size={17}
                      />

                      Delete
                    </button>
                  </div>
                )
              )
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default DeleteDishModal;