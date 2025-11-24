import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Error from "../../bacics/Error";
import Success from "../../bacics/Success";
import { Category, Event } from "../../../assets/ts/interfaces";
import { getCategoryEvent } from "../../../api/categories";
import { updateEvent } from "../../../api/events";

export function UpdateModalEvent({ data_event }: { data_event: Event | null }) {
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [event, setEvent] = useState<Event>();
  const [categories, setCategories] = useState<Category[]>([]);

  const getCategory = async () => {
    try {
      const query = await getCategoryEvent();
      setCategories(query);
    } catch (error) {
      setCategories([]);
      console.error(error);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (data_event) {
          const eventToSet = {
            id: data_event.id,
            titre: data_event.titre,
            lieu: data_event.lieu,
            description: data_event.description,
            date: data_event.date,
            date_limite: data_event.date_limite,
            max_participants: data_event.max_participants,
          };
          setEvent(eventToSet);
        }
      } catch (error) {
        console.error("Erreur lors du chargement des données :", error);
      }
    };

    getCategory();
    fetchData();
  }, [data_event]);

  const handleUpdateSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!event?.id) {
      setError("L'identifiant de l'événement est manquant.");
      return;
    }

    try {
      const response = await updateEvent(event.id, event);

      if (response.success) {
        setSuccess("Événement mis à jour avec succès !");

        setTimeout(() => {
          window.location.reload();
        }, 500);
      } else {
        setError(
          response.message || "Une erreur est survenue lors de la mise à jour"
        );
      }
    } catch (err: any) {
      console.error("Erreur lors de la mise à jour de l'événement :", err);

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
    setEvent((prev) => (prev ? { ...prev, [name]: value } : prev));
  };

  return createPortal(
    <div
      id="modalUpdateEvent"
      className="modal right_modal fade"
      tabIndex={-1}
      aria-hidden="true"
      style={{ backdropFilter: "blur(5px)" }}
    >
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content shadow-sm">
          <div className="modal-header">
            <h5 className="modal-box__title">
              Mise à jour de l'evenement{" "}
              {event ? event.titre : "Aucun événement sélectionné"}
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
                      value={event?.titre}
                      onChange={handleChange}
                      placeholder="Titre"
                    />
                    <label className="text-secondary">
                      Titre de l'événement
                    </label>
                  </div>
                </div>

                <div className="col-md-6">
                  <div className="form-floating">
                    <input
                      type="text"
                      className="form-control"
                      name="lieu"
                      value={event?.lieu}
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
                      value={event?.description}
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
                      name="date"
                      value={
                        event?.date
                          ? new Date(event.date).toISOString().slice(0, 16)
                          : ""
                      }
                      onChange={handleChange}
                      placeholder="Date"
                    />
                    <label className="text-secondary">Date</label>
                  </div>
                </div>

                <div className="col-md-6">
                  <div className="form-floating">
                    <input
                      type="datetime-local"
                      className="form-control"
                      name="date_limite"
                      value={
                        event?.date_limite
                          ? new Date(event.date_limite)
                              .toISOString()
                              .slice(0, 16)
                          : ""
                      }
                      onChange={handleChange}
                      placeholder="Date limite"
                    />
                    <label className="text-secondary">Date limite</label>
                  </div>
                </div>

                <div className="col-md-6">
                  <div className="form-floating">
                    <input
                      type="number"
                      className="form-control"
                      name="max_participants"
                      value={event?.max_participants}
                      onChange={handleChange}
                      placeholder="Participants"
                      min={1}
                    />
                    <label className="text-secondary">Max participants</label>
                  </div>
                </div>

                <div className="col-md-6">
                  <div className="form-floating">
                    <select
                      className="form-select"
                      name="categoryId"
                      value={event?.category?.id || ""}
                      onChange={handleChange}
                    >
                      <option value="">
                        {event?.category?.nom || "Choisir une catégorie"}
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
