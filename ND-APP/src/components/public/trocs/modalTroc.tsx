import { createPortal } from "react-dom";
import { useEffect, useState } from "react";
import { Troc } from "../../../assets/ts/interfaces";
import { closeModal, getDaysSince } from "../../../assets/ts/tools";
import "../../../assets/styles/event/modalEvent.css";
import { useAuth } from "../../../contexts/authContext";
import { createMessage } from "../../../api/messages";
import { createTransactionTroc } from "../../../api/trocs";
import { useNavigate } from "react-router-dom";
import Error from "../../bacics/Error";

type ModalTrocProps = {
  data_troc: Troc | null;
  path: string;
};

export function ModalTroc({ data_troc, path }: ModalTrocProps) {
  const [troc, setTroc] = useState<Troc | null>(null);
  const [error, setError] = useState<string>("");

  const { id: authUserId } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (data_troc) setTroc(data_troc);
  }, [data_troc]);

  const modalEl = document.getElementById("modalTroc");
  if (modalEl) {
    modalEl.addEventListener("hidden.bs.modal", () => {
      window.history.replaceState(null, "", path);
      closeModal("modalTroc");
    });
  }

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!troc || !troc.proposeur.id) {
      setError("Aucun proposeur valide sélectionné.");
      return;
    }

    try {

      const transaction = await createTransactionTroc({
        troc: troc.id,
        demandeur: troc.proposeur.id,
        date_echange: new Date(),
        status: "propose",
      });

      const savedMsg = await createMessage({
        recuPar: troc.proposeur.id,
        content: "Votre offre m'interesse",
        type: "TROC_PROPOSITION",
        transactionTroc: transaction.data.id,
      });

      if (savedMsg.success) {
        closeModal("modalService");

        setTimeout(() => {
          navigate(`/messages/chat/private/${troc.proposeur.id}`);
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
      id="modalTroc"
      aria-hidden="true"
      tabIndex={-1}
      style={{ backdropFilter: "blur(5px)" }}
    >
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content shadow-sm">
          {error && <Error message={error} />}
          <div className="modal-header">
            <h5 className="modal-box__title">
              {troc ? troc.titre : "Aucun troc sélectionné"}
            </h5>
            <button
              className="btn-close"
              data-bs-dismiss="modal"
              aria-label="Fermer"
            ></button>
          </div>

          <div className="modal-body modal-box">
            {troc && (
              <>
                <div className="d-flex align-items-center mb-4">
                  <img
                    src={troc.proposeur.avatar}
                    alt="Proposeur"
                    className="rounded-circle me-3"
                    style={{ width: 60, height: 60, objectFit: "cover" }}
                  />
                  <div>
                    <div className="fw-semibold">
                      {troc.proposeur.prenom} {troc.proposeur.nom}
                    </div>
                    <div className="text-muted small">
                      {troc.proposeur.email}
                    </div>
                    <div className="text-muted small">
                      Publié il y a {getDaysSince(troc.createdAt)}
                    </div>
                  </div>
                </div>

                <p className="modal-box__description">{troc.description}</p>

                {/* Objets offerts */}
                <div className="mb-4">
                  <h6 className="fw-bold mb-3 text-black">🎁 Objets offerts</h6>
                  <div className="row g-3">
                    {troc.objets_offerts.map((obj, idx) => (
                      <div className="col-md-6" key={idx}>
                        <div className="border rounded-4 shadow-sm p-3 h-100 bg-white">
                          <div className="d-flex align-items-center mb-2">
                            <div
                              className="rounded-circle text-white d-flex justify-content-center align-items-center me-3"
                              style={{
                                width: 40,
                                height: 40,
                                fontSize: "1.2rem",
                                backgroundColor: "#60A5FA",
                              }}
                            >
                              🎁
                            </div>

                            <h6 className="mb-0">{obj.nom}</h6>
                          </div>
                          <ul className="modal-box__details">
                            <li>
                              État : <strong>{obj.etat}</strong>
                            </li>
                          </ul>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mb-4">
                  <h6 className="fw-bold mb-3 text-black">
                    🔍 Objets recherchés
                  </h6>
                  <div className="row g-3">
                    {troc.objets_recherches.map((obj, idx) => (
                      <div className="col-md-6" key={idx}>
                        <div className="border rounded-4 shadow-sm p-3 h-100 bg-white">
                          <div className="d-flex align-items-center mb-2">
                            <div
                              className="rounded-circle text-white d-flex justify-content-center align-items-center me-3"
                              style={{
                                width: 40,
                                height: 40,
                                fontSize: "1.2rem",
                                backgroundColor: "#60A5FA",
                              }}
                            >
                              🎁
                            </div>

                            <h6 className="mb-0">{obj.nom}</h6>
                          </div>
                          <ul className="modal-box__details">
                            <li>
                              État : <strong>{obj.etat}</strong>
                            </li>
                          </ul>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>

          {troc?.proposeur.id !== authUserId && (
            <div className="modal-footer border-0">
              <button
                className="btn btn-primary w-50"
                onClick={handleSendMessage}
              >
                Accepter le troc
              </button>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
