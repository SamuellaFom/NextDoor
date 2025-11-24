import { Troc } from "../../../assets/ts/interfaces";
import { getDaysSince, openModal } from "../../../assets/ts/tools";
import { getStatusBadge } from "../events/cardEvent";
import { useAuth } from "../../../contexts/authContext";
import "../../../assets/styles/troc/cardTroc.css";
import { deleteTroc } from "../../../api/trocs";
import { UpdateModalTroc } from "./updateTroc";
import { useState } from "react";

export const CardTroc = ({
  troc,
  onSelectTroc,
  path,
}: {
  troc: Troc;
  onSelectTroc: (e: Troc) => void;
  path?: string;
}) => {
  const { id: authUserId } = useAuth();
  const [trocUpdate, setTrocUpdate] = useState<Troc | null>(null);

  return (
    <>
      <div className="card-troc card shadow-sm rounded-4 p-3 h-100 bg-white d-flex flex-column">
        <div className="d-flex gap-3 mb-3">
          <img
            src={troc.proposeur?.avatar}
            alt="photo"
            className="service-avatar"
          />

          <div className="flex-grow-1">
            <div className="d-flex justify-content-between align-items-start flex-wrap">
              <div className="flex-grow-1">
                <p className="card-troc-title">{troc.titre}</p>
                <p className="card-troc-subinfo">
                  Proposé par {troc.proposeur?.prenom} {troc.proposeur?.nom} ·{" "}
                  {troc.createdAt ? getDaysSince(troc.createdAt) : ""}
                </p>
              </div>
              <div className="d-flex gap-2">
                {troc.status ? getStatusBadge(troc.status) : ""}
              </div>
            </div>
          </div>
        </div>

        <div className="card-troc-content flex-grow-1 d-flex flex-column justify-content-between">
          <div>
            <p className="card-troc-description">{troc.description}</p>

            <div className="card-troc-section">
              🎁 <strong>Objets offerts :</strong>
              <ul className="card-troc-tags">
                {troc.objets_offerts?.map((obj, index) => (
                  <li key={index} className="card-troc-tag">
                    {obj.nom}
                  </li>
                ))}
              </ul>
            </div>

            <div className="card-troc-section">
              🔍 <strong>Objets recherchés :</strong>
              <ul className="card-troc-tags">
                {troc.objets_recherches?.map((obj, index) => (
                  <li key={index} className="card-troc-tag">
                    {obj.nom}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div
            className={`card-event__footer ${
              path === "user" ? "d-flex justify-content-between" : ""
            }`}
          >
            {path === "user" && authUserId === troc.proposeur?.id && (
              <div className="d-flex justify-content-between gap-2">
                <i
                  className="bi bi-trash3-fill text-dark"
                  onClick={() => {
                    if (
                      window.confirm(
                        "Êtes-vous sûr de vouloir supprimer ce troc ?"
                      )
                    ) {
                      deleteTroc(troc.id);
                    }
                  }}
                ></i>
                <i
                  className="bi bi-pencil text-dark"
                  onClick={(e) => {
                    e.preventDefault();
                    openModal("modalUpdateTroc");
                    setTrocUpdate(troc);
                  }}
                ></i>
              </div>
            )}

            <button
              className="btn btn-sm btn-outline-primary card-event__btn"
              onClick={async () => {
                const params = new URLSearchParams(window.location.search);
                params.set("trocId", troc.id);

                const newUrl = `${
                  window.location.pathname
                }?${params.toString()}`;
                window.history.pushState(null, "", newUrl);

                onSelectTroc(troc);
                openModal("modalTroc");
              }}
            >
              En savoir plus
            </button>
          </div>
        </div>
      </div>
      <UpdateModalTroc data_troc={trocUpdate} />
    </>
  );
};
