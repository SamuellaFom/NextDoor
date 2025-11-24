import "../../assets/styles/header.css";
import { useEffect } from "react";
import { openOffcanvas } from "../../assets/ts/tools";
import React from "react";
import { NavItem } from "./navItem";
import { logout } from "../../api/auth";
import { useAuth } from "../../contexts/authContext";
import { useNavigate } from "react-router-dom";

const Header: React.FC = () => {
  const { logout: authenticate, role } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const offcanvas = document.getElementById("offcanvasDarkNavbar");

    if (offcanvas) {
      offcanvas.addEventListener("hidden.bs.offcanvas", function () {});
      return () => {
        offcanvas.removeEventListener("hidden.bs.offcanvas", function () {});
      };
    }
  }, []);

  const handleLogout = async () => {
    await logout();
    authenticate();
  };

  return (
    <>
      <nav className="navbar">
        <div className="container-fluid d-flex justify-content-between align-items-center">
          <button
            className="navbar-toggler bg-white"
            type="button"
            onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
              e.preventDefault();
              openOffcanvas("offcanvasDarkNavbar");
            }}
          >
            <i className="bi bi-list icon-chat"></i>
          </button>

          {role === "utilisateur" && (
            <div className="d-flex">
              <form className="d-flex align-items-center gap-4">
                <i
                  className="bi bi-bell-fill icon-chat"
                  onClick={() => navigate("/suggestions")}
                  style={{ cursor: "pointer" }}
                ></i>
                <i
                  className="bi bi-chat-heart-fill icon-chat"
                  onClick={() => navigate("/messages")}
                  style={{ cursor: "pointer" }}
                ></i>
                <i
                  className="bi bi-person-fill icon-chat"
                  onClick={() => navigate("/user")}
                  style={{ cursor: "pointer" }}
                ></i>
              </form>
            </div>
          )}
        </div>
      </nav>

      <div
        className="offcanvas offcanvas-start text-bg-dark"
        tabIndex={-1}
        id="offcanvasDarkNavbar"
      >
        <div className="offcanvas-header bg-dark py-3 px-4">
          <h5 className="text-white text-center fw-bold fs-4 lh-1 text-uppercase w-100 m-0">
            Nos chers voisins
          </h5>

          <button
            type="button"
            className="btn-close btn-sm btn-close-white position-absolute end-0 me-3"
            data-bs-dismiss="offcanvas"
            aria-label="Close"
          ></button>
        </div>

        <div className="offcanvas-body">
          <ul className="navbar-nav justify-content-end flex-grow-1 pe-3">
            {role === "utilisateur" ? (
              <NavItem href="/" label="Tableau de bord" />
            ) : (
              <NavItem href="/admin" label="Tableau de bord" />
            )}

            {role === "utilisateur" ? (
              <NavItem href="/evenements" label="Évenements" />
            ) : (
              <NavItem href="/admin/events" label="Évenements" />
            )}

            {role === "utilisateur" ? (
              <NavItem href="/services" label="Services" />
            ) : (
              <NavItem href="/admin/services" label="Services" />
            )}

            {role === "utilisateur" ? (
              <NavItem href="/trocs" label="Trocs" />
            ) : (
              <NavItem href="/admin/trocs" label="Trocs" />
            )}

            {role === "utilisateur" && (
              <NavItem href="/journals" label="Journal" />
            )}

            {role === "admin" && (
              <NavItem href="/admin/users" label="Utilisateurs" />
            )}
            {role === "admin" && (
              <NavItem href="/admin/moderations" label="Moderations" />
            )}
          </ul>
        </div>

        <div className="offcanvas-footer p-3">
          <button className="btn btn-danger" onClick={handleLogout}>
            <i className="bi bi-box-arrow-in-right"></i> Déconnexion
          </button>
        </div>
      </div>
    </>
  );
};

export default Header;
