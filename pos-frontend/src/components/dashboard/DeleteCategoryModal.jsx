import {
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { IoMdClose } from "react-icons/io";
import { MdDelete } from "react-icons/md";
import { enqueueSnackbar } from "notistack";

import {
  getMenu,
  deleteCategory,
} from "../../https";

const DeleteCategoryModal = ({
  setIsDeleteCategoryModalOpen,
}) => {
  const queryClient =
    useQueryClient();

  const {
    data: menuResponse,
    isLoading,
  } = useQuery({
    queryKey: ["menu"],
    queryFn: getMenu,
  });

  const categories =
    menuResponse?.data?.data || [];

  const handleDelete = async (
    category
  ) => {
    const confirmed =
      window.confirm(
        `Delete "${category.name}"?\n\nAll dishes inside this category will also be deleted.`
      );

    if (!confirmed) return;

    try {
      await deleteCategory(
        category._id
      );

      enqueueSnackbar(
        `${category.name} deleted successfully.`,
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
          "Failed to delete category.",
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
          max-h-[650px]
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
              Delete Category
            </h2>

            <p className="text-[#8f8f8f] text-sm mt-1">
              Select a category to remove
            </p>
          </div>

          <button
            onClick={() =>
              setIsDeleteCategoryModalOpen(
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

        <div
          className="
            p-5
            max-h-[500px]
            overflow-y-auto
          "
        >
          {isLoading ? (
            <p className="text-[#ababab] text-center py-10">
              Loading categories...
            </p>
          ) : categories.length ===
            0 ? (
            <p className="text-[#ababab] text-center py-10">
              No database categories
              found.
            </p>
          ) : (
            <div className="space-y-3">
              {categories.map(
                (category) => (
                  <div
                    key={
                      category._id
                    }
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
                          category.name
                        }
                      </h3>

                      <p className="text-[#8f8f8f] text-sm mt-1">
                        {category
                          .items
                          ?.length ||
                          0}{" "}
                        dishes
                      </p>
                    </div>

                    <button
                      onClick={() =>
                        handleDelete(
                          category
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
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DeleteCategoryModal;