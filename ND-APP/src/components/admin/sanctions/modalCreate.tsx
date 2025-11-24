import { useState } from "react";
import { createSanctions } from "../../../api/sanctions";
import Error from "../../bacics/Error";
import Success from "../../bacics/Success";
import { Sanction } from "../../../assets/ts/interfaces";

export function ModalCreateSanction() {
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const [sanction, setSanction] = useState<Sanction>({
    type: "",
    raison: "",
    date: new Date().toISOString().slice(0, 16),
    dateFin: new Date().toISOString().slice(0, 16),
    userId: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setSanction((prevSanction) => ({
      ...prevSanction,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!sanction.date || !sanction.dateFin) {
      setError("Les dates sont requises.");
      return;
    }

    if (new Date(sanction.date) > new Date(sanction.dateFin)) {
      setError("La date de fin ne peut pas être antérieure à la date de début");
      return;
    }

    try {
      const response = await createSanctions(sanction);

      if (response.success) {
        setSuccess("Sanction créée avec succès !");

        setSanction({
          type: "",
          raison: "",
          date: new Date().toISOString().slice(0, 16),
          dateFin: new Date().toISOString().slice(0, 16),
          userId: "",
        });
        setTimeout(() => {
          window.location.reload();
        }, 1000);
      } else {
        setError(response.message || "Erreur lors de la création.");
      }
    } catch (err) {
      console.error(err);
      setError("Une erreur inattendue est survenue.");
    }
  };

  return (
    <div
      className="modal fade"
      id="ModalCreateSanction"
      aria-hidden="true"
      style={{ backdropFilter: "blur(5px)" }}
    >
      <div className="modal-dialog modal-dialog-centered modal-lg">
        <div className="modal-content shadow-lg rounded-3">
          <div className="modal-header bg-info text-white shadow-sm">
            <h1 className="modal-title fs-4 fw-bold text-white mb-0">
              <i className="bi bi-shield-exclamation me-2"></i>
              Créer une nouvelle sanction
            </h1>
            <button
              type="button"
              className="btn-close btn-close-white"
              data-bs-dismiss="modal"
              aria-label="Fermer"
            ></button>
          </div>

          <div className="container">
            {error && <Error message={error} />}
            {success && <Success message={success} />}
          </div>

          <div className="modal-body">
            <form className="row g-3" onSubmit={handleSubmit}>
              <div className="col-md-6">
                <label className="form-label fw-semibold">Type</label>
                <select
                  className="form-select"
                  name="type"
                  value={sanction.type}
                  onChange={handleChange}
                  required
                >
                  <option value="">Choisir un type de sanction</option>
                  <option value="avertissement">Avertissement</option>
                  <option value="bannissement_temporaire">
                    Bannissement temporaire
                  </option>
                  <option value="bannissement_definitif">
                    Bannissement définitif
                  </option>
                </select>
              </div>

              <div className="col-md-6">
                <label className="form-label fw-semibold">Raison</label>
                <input
                  type="text"
                  name="raison"
                  value={sanction.raison}
                  onChange={handleChange}
                  className="form-control"
                  placeholder="Ex: Non-respect des règles"
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label fw-semibold">Date</label>
                <input
                  type="datetime-local"
                  name="date"
                  value={sanction.date}
                  onChange={handleChange}
                  className="form-control"
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label fw-semibold">Date de fin</label>
                <input
                  type="datetime-local"
                  name="dateFin"
                  value={sanction.dateFin}
                  onChange={handleChange}
                  className="form-control"
                  required
                />
              </div>

              <div className="col-12">
                <label className="form-label fw-semibold">User ID</label>
                <input
                  type="text"
                  name="userId"
                  value={sanction.userId}
                  onChange={handleChange}
                  className="form-control"
                  placeholder="Ex: ak1223"
                  required
                />
              </div>

              <div className="col-12">
                <button type="submit" className="btn btn-primary">
                  Créer la sanction
                </button>
                <button
                  type="button"
                  className="btn btn-outline-secondary ms-2"
                  data-bs-dismiss="modal"
                >
                  Annuler
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
