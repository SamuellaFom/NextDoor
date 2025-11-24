import {
  BsPeople,
  BsCalendarEvent,
  BsBoxSeam,
  BsTools,
  BsFlag,
  BsExclamationTriangle,
} from "react-icons/bs";
import { useNavigate } from "react-router-dom";

const sections = [
  {
    title: "Événements",
    description: "Gérer les événements",
    icon: <BsCalendarEvent />,
    color: "#e8f0fe",
    path: "/admin/events",
  },
  {
    title: "Services",
    description: "Gérer les services",
    icon: <BsTools />,
    color: "#e6f4ea",
    path: "/admin/services",
  },
  {
    title: "Utilisateurs",
    description: "Comptes & rôles",
    icon: <BsPeople />,
    color: "#fff7e6",
    path: "/admin/users",
  },
  {
    title: "Trocs",
    description: "Annonces de troc",
    icon: <BsBoxSeam />,
    color: "#f1f8f5",
    path: "/admin/trocs",
  },
  {
    title: "Modération",
    description: "Signalements",
    icon: <BsFlag />,
    color: "#fdecea",
    path: "/admin/moderations",
  },
  {
    title: "Sanctions",
    description: "Historique des sanctions",
    icon: <BsExclamationTriangle />,
    color: "#fdf3e7",
    path: "/admin/sanctions",
  }
];

export default function AdminDashboard() {
  const navigate = useNavigate();

  return (
    <div className="container py-5">
      <h1 className="mb-5 text-center">Tableau de bord Admin</h1>
      <div className="row g-4">
        {sections.map((section, index) => (
          <div
            className="col-4"
            key={index}
            onClick={() => navigate(section.path)}
            style={{ cursor: "pointer" }}
          >
            <div
              className="card border-0 rounded-4 shadow-sm h-100"
              style={{ backgroundColor: section.color }}
            >
              <div className="card-body d-flex flex-column">
                <div className="mb-3">
                  <div
                    className="d-inline-flex align-items-center justify-content-center rounded-circle"
                    style={{
                      width: "48px",
                      height: "48px",
                      backgroundColor: "white",
                      boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                    }}
                  >
                    <span style={{ fontSize: "1.5rem", color: "#333" }}>
                      {section.icon}
                    </span>
                  </div>
                </div>
                <h5 className="card-title fw-semibold">{section.title}</h5>
                <p className="card-text text-muted mb-0">
                  {section.description}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
