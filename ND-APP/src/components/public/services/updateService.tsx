import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Error from "../../bacics/Error";
import Success from "../../bacics/Success";
import { Service, Category } from "../../../assets/ts/interfaces";
import { updateService } from "../../../api/services";
import { getCategoryService } from "../../../api/categories";

export function UpdateModalService({
  data_service,
}: {
  data_service: Service | null;
}) {
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [service, setService] = useState<Service>();
  const [categories, setCategories] = useState<Category[]>([]);

  const getCategory = async () => {
    try {
      const query = await getCategoryService();
      setCategories(query);
    } catch (error) {
      setCategories([]);
      console.error(error);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (data_service) {
          const serviceToSet = {
            id: data_service.id,
            titre: data_service.titre,
            lieu: data_service.lieu,
            description: data_service.description,
            date_debut: data_service.date_debut,
            date_fin: data_service.date_fin,
            tarif: data_service.tarif,
            unite: data_service.unite,
            compensationType: data_service.compensationType,
          };
          setService(serviceToSet);
        }
      } catch (error) {
        console.error("Erreur lors du chargement des données :", error);
      }
    };

    getCategory();
    fetchData();
  }, [data_service]);

  const handleUpdateSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!service?.id) {
      setError("L'identifiant du service est manquant");
      return;
    }

    try {
      const response = await updateService(service.id, service);

      if (response.success) {
        setSuccess("Service mis à jour avec succès !");

        setTimeout(() => {
          window.location.reload();
        }, 500);
      } else {
        setError(
          response.message || "Une erreur est survenue lors de la mise à jour"
        );
      }
    } catch (err: any) {
      console.error("Erreur lors de la mise à jour du service :", err);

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
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;

    setService((prev) => {
      if (!prev) return prev;

      return {
        ...prev,
        [name]: name === "tarif" ? Number(value) : value,
      };
    });
  };

  return createPortal(
    <div
      id="modalUpdateService"
      className="modal right_modal fade"
      tabIndex={-1}
      aria-hidden="true"
      style={{ backdropFilter: "blur(5px)" }}
    >
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content shadow-sm">
          <div className="modal-header">
            <h5 className="modal-box__title">
              Mise à jour du Service{" "}
              {service ? service.titre : "Aucun service sélectionné"}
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
                <div className="col-md-6">
                  <div className="form-floating">
                    <input
                      type="text"
                      className="form-control"
                      name="titre"
                      value={service ? service.titre : ""}
                      onChange={handleChange}
                      placeholder="Titre"
                    />
                    <label className="text-secondary">Titre du service</label>
                  </div>
                </div>

                <div className="col-md-6">
                  <div className="form-floating">
                    <input
                      type="text"
                      className="form-control"
                      name="lieu"
                      value={service ? service.lieu : ""}
                      onChange={handleChange}
                      placeholder="Lieu"
                    />
                    <label className="text-secondary">Lieu</label>
                  </div>
                </div>

                <div className="col-12">
                  <div className="form-floating">
                    <textarea
                      className="form-control"
                      name="description"
                      value={service ? service.description : ""}
                      onChange={handleChange}
                      placeholder="Description"
                      style={{ height: "120px" }}
                    />
                    <label className="text-secondary">Description</label>
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="form-floating">
                    <input
                      type="datetime-local"
                      className="form-control"
                      name="date_debut"
                      value={
                        service?.date_debut
                          ? new Date(service.date_debut)
                              .toISOString()
                              .slice(0, 16)
                          : ""
                      }
                      onChange={handleChange}
                      placeholder="Date de début"
                    />
                    <label className="text-secondary">Date de début</label>
                  </div>
                </div>

                <div className="col-md-6">
                  <div className="form-floating">
                    <input
                      type="datetime-local"
                      className="form-control"
                      name="date_fin"
                      value={
                        service?.date_fin
                          ? new Date(service.date_fin)
                              .toISOString()
                              .slice(0, 16)
                          : ""
                      }
                      onChange={handleChange}
                      placeholder="Date de fin"
                    />
                    <label className="text-secondary">Date de fin</label>
                  </div>
                </div>

                <div className="col-12">
                  <div className="form-floating">
                    <select
                      className="form-select"
                      name="compensationType"
                      value={service ? service.compensationType : ""}
                      onChange={handleChange}
                    >
                      <option value="">Choisir un type de compensation</option>
                      <option value="MONETAIRE">Compensation monétaire</option>
                      <option value="SERVICE">Échange de service</option>
                      <option value="NON_RÉMUNÉRÉ">Non rémunéré</option>
                    </select>
                    <label className="text-secondary">
                      Type de compensation
                    </label>
                  </div>
                </div>

                {service && service.compensationType === "MONETAIRE" && (
                  <>
                    <div className="col-md-6">
                      <div className="form-floating">
                        <input
                          type="number"
                          className="form-control"
                          name="tarif"
                          value={service ? service.tarif : ""}
                          onChange={handleChange}
                          placeholder="Tarif"
                          min={0}
                          step="0.01"
                        />
                        <label className="text-secondary">Tarif</label>
                      </div>
                    </div>

                    <div className="col-md-6">
                      <div className="form-floating">
                        <select
                          className="form-select"
                          name="unite"
                          value={service ? service.unite : ""}
                          onChange={handleChange}
                        >
                          <option value="">Choisir une unité</option>
                          <option value="€/heure">Heure</option>
                          <option value="€/jour">Jour</option>
                          <option value="€/semaine">Semaine</option>
                          <option value="€/mois">Mois</option>
                        </select>
                        <label className="text-secondary">Unité</label>
                      </div>
                    </div>
                  </>
                )}

                <div className="form-floating">
                  <select
                    className="form-select"
                    name="categoryId"
                    value={service?.category?.id || ""}
                    onChange={handleChange}
                  >
                    <option value="">
                      {service?.category?.nom || "Choisir une catégorie"}
                    </option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.nom}
                      </option>
                    ))}
                  </select>
                  <label className="text-secondary">Catégorie</label>
                </div>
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
