import { createPortal } from "react-dom";
import { useEffect, useState } from "react";
import { Event } from "../../../assets/ts/interfaces";
import { closeModal, getDaysSince } from "../../../assets/ts/tools";
import "../../../assets/styles/event/modalEvent.css";
import logo from "../../../assets/pictures/logo1.png";
import { participeToEvent } from "../../../api/events";
import { useNavigate } from "react-router-dom";
import Error from "../../bacics/Error";
import { useAuth } from "../../../contexts/authContext";

interface ModalEventProps {
  data_event: Event | null;
  path: string;
}

export function ModalEvent({ data_event, path }: ModalEventProps) {
  const [event, setEvent] = useState<Event | null>(null);
  const [error, setError] = useState<string>("");
  const [sumParticipant, setSumParticipant] = useState<number | null>(null);
  const { id: authUserId } = useAuth();

  const navigate = useNavigate();

  useEffect(() => {
    if (data_event) {
      setEvent(data_event);
      setSumParticipant(data_event.participants ? data_event.participants.length : 0);
    }
  }, [data_event]);

  const modalEl = document.getElementById("modalEvent");
  if (modalEl) {
    const handleHidden = () => {
      window.history.replaceState(null, "", path);
      closeModal("modalEvent");
    };

    modalEl.addEventListener("hidden.bs.modal", handleHidden);
  }

  const handleParticipate = async (e: { preventDefault: () => void }) => {
    e.preventDefault();

    if (!event) {
      setError("Aucun événement sélectionné.");
      return;
    }

    try {
      const query = await participeToEvent(event.id);

      if (query.success) {
        closeModal("modalEvent");

        setTimeout(() => {
          navigate(`/messages/chat/group/${query.data.groupChatId}`);
        }, 1000);
        return;
      }

      setError("Échec de la participation. Veuillez réessayer");
    } catch (error: any) {
      if (
        error.response.status === 400 &&
        error.response.data.data.groupChatId
      ) {
        closeModal("modalEvent");

        setTimeout(() => {
          navigate(
            `/messages/chat/group/${error.response.data.data.groupChatId}`
          );
        }, 300);

        return;
      }
      const errorMessage =
        error?.response?.data?.message ||
        "Une erreur inattendue s'est produite";
      console.error("Failed to participate in the event:", error);
      setError(errorMessage);
    }
  };

  return createPortal(
    <div
      id="modalEvent"
      className="modal right_modal fade"
      tabIndex={-1}
      aria-hidden="true"
      style={{ backdropFilter: "blur(5px)" }}
    >
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content shadow-sm">
          {error && <Error message={error} />}
          <div className="modal-header">
            <h5 className="modal-box__title">
              {event ? event.titre : "Aucun événement sélectionné"}
            </h5>
            <button
              className="btn-close"
              data-bs-dismiss="modal"
              aria-label="Close"
            ></button>
          </div>

          <div className="modal-body modal-box">
            {event && (
              <>
                <div className="modal-box__image">
                  {event.image ? (
                    <img src={event.image} alt="photo" />
                  ) : (
                    <img src={logo} alt="logo" />
                  )}
                </div>

                <div className="modal-box__badges mb-3">
                  <span className="badge bg-primary text-uppercase">
                    {event.category?.nom}
                  </span>
                    <span className={"badge bg-danger text-uppercase"}>
                    {event.status ? event.status.replace("_", " ") : ""}
                  </span>
                </div>

                <p className="modal-box__description">{event.description}</p>

                <ul className="modal-box__details">
                  <li>
                    📍 <strong>Lieu :</strong> {event.lieu}
                  </li>
                  <li>
                    📅 <strong>Date :</strong>{" "}
                    {event.date ? new Date(event.date).toLocaleString() : ""}
                  </li>
                  {event.date_limite && (
                    <li>
                      ⏰ <strong>Date limite :</strong>{" "}
                      {new Date(event.date_limite).toLocaleString()}
                    </li>
                  )}
                  <li>
                    <div className="d-flex flex-wrap gap-3 align-items-center">
                      <span>
                        👥 <strong>Participants max :</strong>{" "}
                        {event.max_participants}
                      </span>
                      <span>
                        <strong>{sumParticipant}</strong> inscrits
                      </span>
                    </div>
                  </li>
                </ul>

                {event.organisateur && (
                  <div className="d-flex align-items-center mt-4">
                    <img
                      src={event.organisateur.avatar}
                      alt="Organisateur"
                      className="rounded-circle me-3"
                      style={{ width: 60, height: 60, objectFit: "cover" }}
                    />
                    <div>
                      <div className="fw-semibold">
                        {event.organisateur.prenom} {event.organisateur.nom}
                      </div>
                      <div className="text-muted small">
                        Publié il y a {event.createdAt ? getDaysSince(event.createdAt) : ""}
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
          {event?.organisateur && event.organisateur.id !== authUserId && (
            <div className="modal-footer border-0">
              <button
                className="btn btn-primary w-50"
                onClick={handleParticipate}
              >
                Je participe
              </button>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
