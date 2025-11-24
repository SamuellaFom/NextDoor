import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Error from "../../bacics/Error";
import Success from "../../bacics/Success";
import { Troc } from "../../../assets/ts/interfaces";
import { updateTroc } from "../../../api/trocs";
import { possibleEtats } from "../../../assets/ts/interfaces";

export function UpdateModalTroc({ data_troc }: { data_troc: Troc | null }) {
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [troc, setTroc] = useState<Troc>();

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (data_troc) {
          const trocToSet = {
            id: data_troc.id,
            titre: data_troc.titre,
            description: data_troc.description,
            objets_offerts: data_troc.objets_offerts,
            objets_recherches: data_troc.objets_recherches,
          };
          setTroc(trocToSet);
        }
      } catch (error) {
        console.error("Erreur lors du chargement des données :", error);
      }
    };

    fetchData();
  }, [data_troc]);

  const handleUpdateSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!troc?.id) {
      setError("L'identifiant du troc est manquant");
      return;
    }

    try {
      const response = await updateTroc(troc.id, troc);

      if (response.success) {
        setSuccess("Troc mis à jour avec succès !");

        setTimeout(() => {
          window.location.reload();
        }, 500);
      } else {
        setError(
          response.message || "Une erreur est survenue lors de la mise à jour"
        );
      }
    } catch (err: any) {
      console.error("Erreur lors de la mise à jour du troc :", err);

      if (err?.response?.status === 400) {
        setError("Erreur de validation des données. Vérifiez vos champs");
      } else if (err?.response?.status === 404) {
        setError("Événement introuvable.");
      } else {
        setError("Une erreur est survenue, veuillez réessayer plus tard");
      }
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setTroc((prev) => {
      if (!prev) return prev;

      return { ...prev, [name]: value };
    });
  };

  const handleObjectChange = (
    index: number,
    type: "objets_offerts" | "objets_recherches",
    field: string,
    value: string
  ) => {
    const updated = [...troc[type]];
    updated[index][field] = value;
    setTroc((prev) => {
      if (!prev) return prev;

      return { ...prev, [type]: updated };
    });
  };

  const addObjectField = (type: "objets_offerts" | "objets_recherches") => {
    setTroc((prev) => {
      if (!prev) return prev;

      return {
        ...prev,
        [type]: [...(prev[type] || []), { nom: "", etat: "" }],
      };
    });
  };

  const removeObjectField = (
    type: "objets_offerts" | "objets_recherches",
    index: number
  ) => {
    setTroc((prev) => {
      if (!prev) return prev;
      const updatedList = [...(prev[type] || [])];
      if (updatedList.length > 1) {
        updatedList.splice(index, 1);
      }
      return { ...prev, [type]: updatedList };
    });
  };

  return createPortal(
    <div
      id="modalUpdateTroc"
      className="modal right_modal fade"
      tabIndex={-1}
      aria-hidden="true"
      style={{ backdropFilter: "blur(5px)" }}
    >
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content shadow-sm">
          <div className="modal-header">
            <h5 className="modal-box__title">
              Mise à jour du Troc {troc ? troc.titre : "Aucun troc sélectionné"}
            </h5>
            <button
              className="btn-close"
              data-bs-dismiss="modal"
              aria-label="Close"
            ></button>
          </div>

          <div className="modal-body modal-box">
            {error && <Error message={error} />}
            {success && <Success message={success} />}

            <form onSubmit={handleUpdateSubmit} className="modal-form">
              <div className="row g-4">
                <div className="mb-3">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Titre"
                    name="titre"
                    value={troc?.titre ?? ""}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="mb-4">
                  <textarea
                    className="form-control"
                    placeholder="Description"
                    name="description"
                    value={troc?.description ?? ""}
                    onChange={handleChange}
                    required
                    style={{ height: "100px" }}
                  />
                </div>

                <h6 className="fw-semibold">Objets offerts</h6>
                {troc &&
                  troc.objets_offerts?.map((obj, index) => (
                    <div
                      key={index}
                      className="row g-2 mb-2 align-items-center"
                    >
                      {["nom", "etat"].map((field) => (
                        <div className="col" key={field}>
                          {field === "etat" ? (
                            <select
                              className="form-select"
                              value={obj.etat}
                              onChange={(e) =>
                                handleObjectChange(
                                  index,
                                  "objets_offerts",
                                  "etat",
                                  e.target.value
                                )
                              }
                              required
                            >
                              <option value="">Toutes états</option>
                              {possibleEtats.map((etat) => (
                                <option key={etat} value={etat}>
                                  {etat}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <input
                              type="text"
                              className="form-control"
                              placeholder={
                                field.charAt(0).toUpperCase() + field.slice(1)
                              }
                              value={obj[field as keyof typeof obj]}
                              onChange={(e) =>
                                handleObjectChange(
                                  index,
                                  "objets_offerts",
                                  field,
                                  e.target.value
                                )
                              }
                              required
                            />
                          )}
                        </div>
                      ))}

                      {troc.objets_offerts &&
                        troc.objets_offerts.length > 1 && (
                          <div className="col-auto">
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-danger align-items-center gap-1 rounded-pill shadow-s"
                              onClick={() =>
                                removeObjectField("objets_offerts", index)
                              }
                              title="Supprimer cet objet"
                            >
                              <i className="bi bi-x-lg"></i>
                            </button>
                          </div>
                        )}
                    </div>
                  ))}
              </div>
              <div className="mt-2 mb-3">
                <button
                  type="button"
                  className="btn btn-sm btn-outline-dark d-flex align-items-center gap-1 rounded-pill shadow-sm"
                  onClick={() => addObjectField("objets_offerts")}
                >
                  <i className="bi bi-plus-circle-fill"></i>
                  Ajouter
                </button>
              </div>

              <h6 className="fw-semibold">Objets recherchés</h6>
              {troc &&
                troc.objets_recherches?.map((obj, index) => (
                  <div key={index} className="row g-2 mb-2 align-items-center">
                    {["nom", "etat"].map((field) => (
                      <div className="col" key={field}>
                        {field === "etat" ? (
                          <select
                            className="form-select"
                            value={obj.etat}
                            onChange={(e) =>
                              handleObjectChange(
                                index,
                                "objets_recherches",
                                "etat",
                                e.target.value
                              )
                            }
                            required
                          >
                            <option value="">Toutes états</option>
                            {possibleEtats.map((etat) => (
                              <option key={etat} value={etat}>
                                {etat}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <input
                            type="text"
                            className="form-control"
                            placeholder={
                              field.charAt(0).toUpperCase() + field.slice(1)
                            }
                            value={obj[field as keyof typeof obj]}
                            onChange={(e) =>
                              handleObjectChange(
                                index,
                                "objets_recherches",
                                field,
                                e.target.value
                              )
                            }
                            required
                          />
                        )}
                      </div>
                    ))}
                    {troc.objets_recherches &&
                      troc.objets_recherches.length > 1 && (
                        <div className="col-auto">
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger align-items-center align-items-center gap-1 rounded-pill shadow-s"
                            onClick={() =>
                              removeObjectField("objets_recherches", index)
                            }
                            title="Supprimer cet objet"
                          >
                            <i className="bi bi-x-lg"></i>
                          </button>
                        </div>
                      )}
                  </div>
                ))}
              <div className="mt-2 mb-4">
                <button
                  type="button"
                  className="btn btn-sm btn-outline-dark d-flex align-items-center gap-1 rounded-pill shadow-sm"
                  onClick={() => addObjectField("objets_recherches")}
                >
                  <i className="bi bi-plus-circle-fill"></i>
                  Ajouter
                </button>
              </div>

              <div className="text-end mt-4">
                <button
                  type="submit"
                  className="btn btn-outline-primary btn-submit px-4 py-2 shadow-sm"
                >
                  Mettre à jour
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
