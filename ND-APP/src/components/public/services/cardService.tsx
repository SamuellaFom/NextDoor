import { Service } from "../../../assets/ts/interfaces";
import { getDaysSince, openModal } from "../../../assets/ts/tools";
import "../../../assets/styles/service/cardService.css";
import { useAuth } from "../../../contexts/authContext";
import { deleteService } from "../../../api/services";
import { UpdateModalService } from "./updateService";
import { useState } from "react";

export function CardService({
  service,
  onSelectService,
  path,
}: {
  service: Service;
  onSelectService: (e: Service) => void;
  path?: string;
}) {
  const { id: authUserId } = useAuth();
  const [serviceUpdate, setServiceUpdate] = useState<Service | null>(null);

  return (
    <>
      <div className="card-service card shadow-sm rounded-4 p-3 h-100 bg-white d-flex flex-column">
        <div className="d-flex gap-3 mb-3">
          <img
            src={service.prestataire?.avatar}
            alt="photo"
            className="service-avatar"
          />

          <div className="flex-grow-1">
            <div className="d-flex justify-content-between align-items-start flex-wrap">
              <div className="flex-grow-1">
                <p className="card-service-title">{service.titre}</p>
                <p className="card-service-subinfo">
                  Proposé par {service.prestataire?.prenom}{" "}
                  {service.prestataire?.nom} ·{" "}
                  {service.createdAt && getDaysSince(service.createdAt)}
                </p>
              </div>
              <span className="badge badge-service text-uppercase">
                {service.category?.nom}
              </span>
            </div>
          </div>
        </div>

        <div className="card-service-content flex-grow-1 d-flex flex-column justify-content-between">
          <div>
            <p className="card-service-description">{service.description}</p>

            <div className="card-service-section">
              📍 <strong>Lieu :</strong> {service.lieu}
            </div>

            <div className="card-service-section">
              📅 <strong>Date début :</strong>{" "}
              {service.date_debut &&
                new Date(service.date_debut).toLocaleString()}
            </div>

            {service.date_fin && (
              <div className="card-service-section">
                📅 <strong>Date fin :</strong>{" "}
                {new Date(service.date_fin).toLocaleString()}
              </div>
            )}

            {service.compensationType === "MONETAIRE" &&
              service.tarif &&
              service.unite && (
                <div className="card-service-section">
                  💰 <strong>Compensation :</strong> {service.tarif}{" "}
                  {service.unite}
                </div>
              )}

            {service.compensationType === "SERVICE" && (
              <div className="card-service-section">
                💰 <strong>Compensation :</strong> Échange d'un service
              </div>
            )}

            {service.compensationType === "NON_RÉMUNÉRÉ" && (
              <div className="card-service-section">
                💰 <strong>Compensation :</strong> Non rémunéré
              </div>
            )}
          </div>

          <div
            className={`card-event__footer ${
              path === "user" ? "d-flex justify-content-between" : ""
            }`}
          >
            {path === "user" && authUserId === service.prestataire?.id && (
              <div className="d-flex justify-content-between gap-2">
                <i
                  className="bi bi-trash3-fill text-dark"
                  onClick={() => {
                    if (
                      window.confirm(
                        "Êtes-vous sûr de vouloir supprimer ce service ?"
                      )
                    ) {
                      deleteService(service.id);
                    }
                  }}
                ></i>
                <i
                  className="bi bi-pencil text-dark"
                  onClick={(e) => {
                    e.preventDefault();
                    openModal("modalUpdateService");
                    setServiceUpdate(service);
                  }}
                ></i>
              </div>
            )}

            <button
              className="btn btn-sm btn-outline-primary card-event__btn"
              onClick={async () => {
                const params = new URLSearchParams(window.location.search);
                params.set("serviceId", service.id);

                const newUrl = `${
                  window.location.pathname
                }?${params.toString()}`;
                window.history.pushState(null, "", newUrl);

                onSelectService(service);
                openModal("modalService");
              }}
            >
              En savoir plus
            </button>
          </div>
        </div>
      </div>
      <UpdateModalService data_service={serviceUpdate} />
    </>
  );
}
