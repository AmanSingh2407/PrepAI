import { Navigate, useLocation, Outlet } from "react-router-dom";
import { isLoggedIn } from "../utils/api";

const ProtectedRoute = ({ children }) => {
  const location = useLocation();
  const auth = isLoggedIn();

  if (!auth) {
    // Redirect to login modal using Home as safe background so close/X always works
    return (
      <Navigate
        to="/login"
        state={{
          background: { pathname: "/", search: "", hash: "", state: null, key: "default" },
          from: location.pathname,
        }}
        replace
      />
    );
  }

  return children ? children : <Outlet />;
};

export default ProtectedRoute;
