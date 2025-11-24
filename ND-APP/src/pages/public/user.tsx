import { useEffect, useState } from "react";
import { CardEvent } from "../../components/public/events/cardEvent";
import { CardService } from "../../components/public/services/cardService";
import { CardTroc } from "../../components/public/trocs/cardTroc";
import { getInfoUser } from "../../api/users";
import { Service, Troc, User, Event } from "../../assets/ts/interfaces";
import { ModalEvent } from "../../components/public/events/modalEvent";
import { ModalService } from "../../components/public/services/modalService";
import { ModalTroc } from "../../components/public/trocs/modalTroc";
import { useNavigate, useParams } from "react-router-dom";
import { getUser } from "../../api/users";
import { useAuth } from "../../contexts/authContext";
import { createMessage } from "../../api/messages";

const UserInfoPage = () => {
  const [user, setUser] = useState<User | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [trocs, setTrocs] = useState<Troc[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [event, setEvent] = useState<Event | null>(null);
  const [service, setService] = useState<Service | null>(null);
  const [troc, setTroc] = useState<Troc | null>(null);
  const prefix = import.meta.env.VITE_APP_PREFIXE;
  const { userId } = useParams();
  const authUserId = useAuth().id;
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUserAndData = async () => {
      try {
        let response;

        if (userId) {
          response = await getUser(userId);
        } else {
          response = await getInfoUser();
        }

        if (response.success) {
          const data = response.data;

          setUser(data.user || data);
          setServices(data.services || []);
          setTrocs(data.trocs || []);
          setEvents(data.events || []);
        } else {
          console.error("Erreur dans la récupération des infos utilisateur.");
        }
      } catch (error) {
        console.error("Erreur lors de la récupération :", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUserAndData();
  }, [userId]);

  const handleSendConnectMessage = async (toUserId: string) => {
    try {
      const content = "Salut ! On devrait échanger 😄";

      const savedMsg = await createMessage({
        recuPar: toUserId,
        content,
        type: "TEXT",
      });

      if (savedMsg.success) {
        setTimeout(() => {
          navigate(`/messages/chat/private/${toUserId}`);
        }, 300);
      }
    } catch (error) {
      console.warn("Erreur lors de l'envoi du message de connexion :", error);
      alert("Impossible d’envoyer le message pour le moment.");
    }
  };

  if (isLoading) {
    return <div className="p-6 text-center">Chargement...</div>;
  }

  if (!user) {
    return (
      <div className="p-6 text-center text-red-600">
        Utilisateur introuvable.
      </div>
    );
  }

  return (
    <>
      <div className="container py-5">
        <div className="card mb-5 border-0 shadow-lg p-4 bg-white">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-center gap-4">
            <div className="d-flex flex-column flex-md-row align-items-center gap-4">
              <img
                src={user.avatar}
                alt="Avatar"
                className="rounded-circle border border-3 shadow"
                style={{ width: "110px", height: "110px", objectFit: "cover" }}
              />
              <div>
                <h2 className="h4 fw-bold mb-1">
                  {user.nom} {user.prenom}
                </h2>
                <p className="text-muted mb-1">{user.email}</p>
                <p className="text-muted mb-2">
                  📍 {user.adresse},{user?.ville?.nom}
                </p>
                <div className="d-flex flex-wrap gap-2">
                  <span className="badge rounded-pill bg-primary px-3 py-2">
                    🎉 {events.length} événement{events.length > 1 ? "s" : ""}
                  </span>
                  <span className="badge rounded-pill bg-success px-3 py-2">
                    🔄 {trocs.length} troc{trocs.length > 1 ? "s" : ""}
                  </span>
                  <span className="badge rounded-pill bg-warning text-dark px-3 py-2">
                    💼 {services.length} service{services.length > 1 ? "s" : ""}
                  </span>
                </div>
              </div>
            </div>

            {authUserId !== user.id && user.id && (
              <button
                className="btn btn-outline-info btn-sm mt-3 mt-md-0"
                onClick={() => handleSendConnectMessage(user.id!)}
              >
                Se connecter
              </button>
            )}
          </div>
        </div>

        <ul
          className="nav nav-tabs nav-fill mb-4 bg-white"
          id="profileTabs"
          role="tablist"
        >
          <li className="nav-item" role="presentation">
            <button
              className="nav-link active"
              id="events-tab"
              data-bs-toggle="tab"
              data-bs-target="#events"
              type="button"
              role="tab"
            >
              🎉 Événements
            </button>
          </li>
          <li className="nav-item" role="presentation">
            <button
              className="nav-link"
              id="trocs-tab"
              data-bs-toggle="tab"
              data-bs-target="#trocs"
              type="button"
              role="tab"
            >
              🔄 Trocs
            </button>
          </li>
          <li className="nav-item" role="presentation">
            <button
              className="nav-link"
              id="services-tab"
              data-bs-toggle="tab"
              data-bs-target="#services"
              type="button"
              role="tab"
            >
              💼 Services
            </button>
          </li>
        </ul>

        <div className="tab-content" id="profileTabsContent">
          <div
            className="tab-pane fade show active"
            id="events"
            role="tabpanel"
          >
            {events.length === 0 ? (
              <p className="text-muted fst-italic">
                Aucun événement pour le moment.
              </p>
            ) : (
              <div className="row g-4">
                {events.map((event) => (
                  <div className="col-md-6 col-lg-4" key={event.id}>
                    <CardEvent
                      event={event}
                      onSelectEvent={() => setEvent(event)}
                      path="user"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="tab-pane fade" id="trocs" role="tabpanel">
            {trocs.length === 0 ? (
              <p className="text-muted fst-italic">Aucun troc disponible.</p>
            ) : (
              <div className="row g-4">
                {trocs.map((troc) => (
                  <div className="col-md-6 col-lg-4" key={troc.id}>
                    <CardTroc troc={troc} onSelectTroc={() => setTroc(troc)} path="user"/>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="tab-pane fade" id="services" role="tabpanel">
            {services.length === 0 ? (
              <p className="text-muted fst-italic">Aucun service proposé.</p>
            ) : (
              <div className="row g-4">
                {services.map((service) => (
                  <div className="col-md-6 col-lg-4" key={service.id}>
                    <CardService
                      service={service}
                      onSelectService={() => setService(service)}
                      path="user"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <ModalEvent data_event={event} path={`${prefix}/`} />
        <ModalService data_service={service} path={`${prefix}/`} />
        <ModalTroc data_troc={troc} path={`${prefix}/`} />
      </div>
    </>
  );
};

export default UserInfoPage;
