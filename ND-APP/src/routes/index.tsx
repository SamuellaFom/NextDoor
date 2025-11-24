import { Route, Routes, useLocation } from "react-router-dom";
import Login from "../pages/public/Login";
import Register from "../pages/public/register";
import Header from "../components/bacics/header";
import PrivateRoute from "../components/bacics/PrivateRoute";
import Home from "../pages/public/home";
import { useAuth } from "../contexts/authContext";
import Services from "../pages/public/service";
import { Events } from "../pages/public/event";
import Trocs from "../pages/public/troc";
import Messages from "../pages/public/message";
import UserInfoPage from "../pages/public/user";
import Unauthorized from "../pages/public/unauthorized";
import AdminDashboard from "../pages/admin/home";
import { UsersTable } from "../pages/admin/user";
import { ModerationTable } from "../pages/admin/moderation";
import { EventsTable } from "../pages/admin/event";
import { ServicesTable } from "../pages/admin/service";
import { TrocTable } from "../pages/admin/troc";
import SuggestionsPage from "../pages/public/suggestionsPage";
import Journal from "../components/public/journal/journal";
import { SanctionTable } from "../pages/admin/sanction";

const AppRoutes = () => {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  const isPublicRoute = ["/login", "/sign-up"].includes(location.pathname);

  return (
    <>
      {isAuthenticated && !isPublicRoute && <Header />}
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/sign-up" element={<Register />} />
        <Route path="/unauthorized" element={<Unauthorized />} />

        <Route
          path="/"
          element={
            <PrivateRoute
              element={<Home />}
              allowedRoles={["utilisateur", "admin"]}
            />
          }
        />
        <Route
          path="/services"
          element={
            <PrivateRoute
              element={<Services />}
              allowedRoles={["utilisateur", "admin"]}
            />
          }
        />
        <Route
          path="/evenements"
          element={
            <PrivateRoute
              element={<Events />}
              allowedRoles={["utilisateur", "admin"]}
            />
          }
        />
        <Route
          path="/journals"
          element={
            <PrivateRoute
              element={<Journal />}
              allowedRoles={["utilisateur", "admin"]}
            />
          }
        />
        <Route
          path="/messages"
          element={
            <PrivateRoute
              element={<Messages />}
              allowedRoles={["utilisateur", "admin"]}
            />
          }
        />
        <Route
          path="/messages/chat/private/:userId"
          element={
            <PrivateRoute
              element={<Messages />}
              allowedRoles={["utilisateur", "admin"]}
            />
          }
        />
        <Route
          path="/messages/chat/group/:groupId"
          element={
            <PrivateRoute
              element={<Messages />}
              allowedRoles={["utilisateur", "admin"]}
            />
          }
        />
        <Route
          path="/user/:userId"
          element={
            <PrivateRoute
              element={<UserInfoPage />}
              allowedRoles={["utilisateur", "admin"]}
            />
          }
        />

        <Route
          path="/user"
          element={
            <PrivateRoute
              element={<UserInfoPage />}
              allowedRoles={["utilisateur", "admin"]}
            />
          }
        />

        <Route
          path="/trocs"
          element={
            <PrivateRoute
              element={<Trocs />}
              allowedRoles={["utilisateur", "admin"]}
            />
          }
        />

        <Route
          path="/admin/"
          element={
            <PrivateRoute
              element={<AdminDashboard />}
              allowedRoles={["admin"]}
            />
          }
        />

        <Route
          path="/admin/users"
          element={
            <PrivateRoute element={<UsersTable />} allowedRoles={["admin"]} />
          }
        />
        <Route
          path="/admin/moderations"
          element={
            <PrivateRoute
              element={<ModerationTable />}
              allowedRoles={["admin"]}
            />
          }
        />

        <Route
          path="/admin/events"
          element={
            <PrivateRoute element={<EventsTable />} allowedRoles={["admin"]} />
          }
        />

        <Route
          path="/admin/services"
          element={
            <PrivateRoute
              element={<ServicesTable />}
              allowedRoles={["admin"]}
            />
          }
        />

        <Route
          path="/admin/trocs"
          element={
            <PrivateRoute element={<TrocTable />} allowedRoles={["admin"]} />
          }
        />

        <Route
          path="/admin/sanctions"
          element={
            <PrivateRoute
              element={<SanctionTable />}
              allowedRoles={["admin"]}
            />
          }
        />

        <Route
          path="/suggestions"
          element={<PrivateRoute element={<SuggestionsPage />} />}
        />
      </Routes>
    </>
  );
};

export default AppRoutes;
