import { createPortal } from "react-dom";
import { useEffect, useState } from "react";
import { Service } from "../../../assets/ts/interfaces";
import "../../../assets/styles/event/modalEvent.css";
import { closeModal, getDaysSince } from "../../../assets/ts/tools";
import Error from "../../bacics/Error";
import { useAuth } from "../../../contexts/authContext";
import { useNavigate } from "react-router-dom";
import { createMessage } from "../../../api/messages";
import { createTransactionService } from "../../../api/services";

interface ModalServiceProps {
  data_service: Service | null;
  path: string;
}

export function ModalService({ data_service, path }: ModalServiceProps) {
  const [service, setService] = useState<Service | null>(null);
  const [error, setError] = useState<string>("");
  const [serviceEchange, setServiceEchange] = useState<string>("");

  const { id: authUserId } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (data_service) {
      setService(data_service);
    }
  }, [data_service]);

  const modalEl = document.getElementById("modalService");
  if (modalEl) {
    const handleHidden = () => {
      window.history.replaceState(null, "", path);
      closeModal("modalService");
    };

    modalEl.addEventListener("hidden.bs.modal", handleHidden);
  }

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!service || !service.prestataire?.id) {
      setError("Aucun prestataire valide sélectionné.");
      return;
    }

    try {
      const transaction = await createTransactionService({
        service: service.id,
        demandeur: service.prestataire.id,
        compensationType: service.compensationType,
        montant:
          service.compensationType === "MONETAIRE" ? service.tarif : null,
        serviceEnEchange:
          service.compensationType === "SERVICE" ? serviceEchange : undefined,
        status: "propose",
      });

      const savedMsg = await createMessage({
        recuPar: service.prestataire.id,
        content: "Votre offre m'interesse",
        type: "SERVICE_PROPOSITION",
        transactionService: transaction.data.id,
      });

      if (savedMsg.success) {
        closeModal("modalService");

        setTimeout(() => {
          navigate(`/messages/chat/private/${service.prestataire.id}`);
        }, 300);
      }
    } catch (err) {
      console.error("Erreur lors de la redirection vers la messagerie :", err);
      setError("Une erreur est survenue. Veuillez réessayer.");
    }
  };

  return createPortal(
    <div
      className="modal right_modal fade"
      id="modalService"
      tabIndex={-1}
      aria-hidden="true"
      style={{ backdropFilter: "blur(5px)" }}
    >
      <div className="modal-dialog modal-dialog-centered modal-lg">
        <div className="modal-content shadow-sm">
          {error && <Error message={error} />}
          <div className="modal-header">
            <h5 className="modal-box__title">{service && service.titre}</h5>
            <button
              className="btn-close"
              data-bs-dismiss="modal"
              aria-label="Fermer"
            ></button>
          </div>

          <div className="modal-body modal-box">
            {service && (
              <>
                <div className="d-flex align-items-center mb-4">
                  <img
                    src={service.prestataire.avatar}
                    alt="Prestataire"
                    className="rounded-circle me-3"
                    style={{ width: 60, height: 60, objectFit: "cover" }}
                  />

                  <div>
                    <div className="fw-semibold">
                      {service.prestataire.prenom} {service.prestataire.nom}
                    </div>
                    <div className="text-muted small">
                      {service.prestataire.email}
                    </div>
                    <div className="text-muted small">
                      Publié il y a {getDaysSince(service.createdAt)}
                    </div>
                  </div>
                </div>

                <div className="modal-box__badges mb-3">
                  <span className="badge bg-primary text-uppercase">
                    {service.category.nom}
                  </span>
                </div>

                <p className="modal-box__description">{service.description}</p>
                <ul className="modal-box__details">
                  <li>
                    📍 <strong>Lieu :</strong> {service.lieu}
                  </li>
                  <li>
                    📅 <strong>Date début :</strong>{" "}
                    {new Date(service.date_debut).toLocaleString()}
                  </li>
                  {service.date_fin && (
                    <li>
                      📅 <strong>Date fin :</strong>{" "}
                      {new Date(service.date_fin).toLocaleString()}
                    </li>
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
                </ul>
              </>
            )}

            {service && service.compensationType === "SERVICE" && (
              <div className="form-floating mt-3">
                <textarea
                  className="form-control"
                  placeholder="Service que vous proposez en retour"
                  style={{ height: 100 }}
                  value={serviceEchange}
                  onChange={(e) => setServiceEchange(e.target.value)}
                />
                <label>Quel service proposez-vous en échange ?</label>
              </div>
            )}
          </div>

          {service?.prestataire.id !== authUserId && (
            <div className="modal-footer border-0">
              {service?.compensationType === "NON_RÉMUNÉRÉ" && (
                <button
                  className="btn btn-success w-50"
                  onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
                    handleSendMessage(e);
                  }}
                >
                  Accepter le service (non rénuméré)
                </button>
              )}

              {service?.compensationType === "MONETAIRE" && (
                <button
                  className="btn btn-primary w-50"
                  onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
                    handleSendMessage(e);
                  }}
                >
                  Accepter pour {service.tarif} {service.unite}
                </button>
              )}

              {service?.compensationType === "SERVICE" && (
                <button
                  className="btn btn-warning w-50"
                  onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
                    e.preventDefault();
                    handleSendMessage(e);
                  }}
                >
                  Soumettre votre offre
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
