import { getDaysSince, openModal } from "../../../assets/ts/tools";
import { Event } from "../../../assets/ts/interfaces";
import { JSX, useState } from "react";
import "../../../assets/styles/event/cardEvent.css";
import logo from "../../../assets/pictures/logo1.png";
import { deleteEvent } from "../../../api/events";
import { useAuth } from "../../../contexts/authContext";
import { UpdateModalEvent } from "./updateEvent";

export function getStatusBadge(status: string): JSX.Element {
  return <span className={`badge bg-warning text-uppercase`}>{status}</span>;
}

export function CardEvent({
  event,
  onSelectEvent,
  path,
}: {
  event: Event;
  onSelectEvent: (e: Event) => void;
  path?: string;
}) {
  const { id: authUserId } = useAuth();
  const [eventUpdate, setEventUpdate] = useState<Event | null>(null);

  return (
    <>
      <div className="card-event">
        {event.image !== null ? (
          <div className="card-event__image">
            <img src={event.image} alt="photo" />
          </div>
        ) : (
          <div className="card-event__image">
            <img src={logo} alt="logo" />
          </div>
        )}

        <div className="card-event__content">
          <div>
            <h5 className="card-event__title">{event.titre}</h5>

            <div className="card-event__badges">
              <span className="badge badge-event text-uppercase">
                {event.category?.nom ?? ""}
              </span>
              {getStatusBadge(event.status ?? "")}
            </div>

            <p className="card-event__description" title={event.description}>
              {event.description}
            </p>

            <ul className="card-event__details">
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
                👥 <strong>Participants max :</strong> {event.max_participants}
              </li>
              <li className="text-muted small">
                {event.createdAt ? getDaysSince(event.createdAt) : ""}
              </li>
            </ul>
          </div>

          <div
            className={`card-event__footer ${
              path === "user" ? "d-flex justify-content-between" : ""
            }`}
          >
            {path === "user" &&
              event.organisateur &&
              authUserId === event.organisateur.id && (
                <div className="d-flex justify-content-between gap-2">
                  <i
                    className="bi bi-trash3-fill"
                    onClick={() => {
                      if (
                        window.confirm(
                          "Êtes-vous sûr de vouloir supprimer cet evenement ?"
                        )
                      ) {
                        deleteEvent(event.id);
                        setTimeout(() => {
                          window.location.reload();
                        }, 500);
                      }
                    }}
                  ></i>
                  <i
                    className="bi bi-pencil"
                    onClick={(e) => {
                      e.preventDefault();
                      openModal("modalUpdateEvent");
                      setEventUpdate(event);
                    }}
                  ></i>
                </div>
              )}

            <button
              className="btn btn-sm btn-outline-primary card-event__btn"
              onClick={async () => {
                const params = new URLSearchParams(window.location.search);
                params.set("evenementId", event.id);

                const newUrl = `${
                  window.location.pathname
                }?${params.toString()}`;
                window.history.pushState(null, "", newUrl);

                onSelectEvent(event);
                openModal("modalEvent");
              }}
            >
              En savoir plus
            </button>
          </div>
        </div>
      </div>
      <UpdateModalEvent data_event={eventUpdate} />
    </>
  );
}
