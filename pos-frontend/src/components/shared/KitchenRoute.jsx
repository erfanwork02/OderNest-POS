import { Navigate } from "react-router-dom";
import useSessionUser from "../../hooks/useSessionUser";
import { canAccessKitchen } from "../../utils/kitchen";

export default function KitchenRoute({ children }) {
  const { data: user, isPending, isError } = useSessionUser();
  if (isPending) return <p className="p-8 text-white bg-[#161616]" role="status">Checking kitchen access...</p>;
  if (isError || !user) return <Navigate to="/auth" replace />;
  if (!canAccessKitchen(user.role)) return <Navigate to="/home" replace />;
  return children;
}
