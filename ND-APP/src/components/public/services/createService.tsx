import { useEffect, useState } from "react";
import "../../../assets/styles/event/modalEvent.css";
import { getCategoryService } from "../../../api/categories";
import { createServices } from "../../../api/services";
import { Category } from "../../../assets/ts/interfaces";
import Success from "../../bacics/Success";
import Error from "../../bacics/Error";
import { AxiosError } from "axios";

export default function ModalCreateService() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [error, setError] = useState<string>("");
  const [success, setSuccess] = useState<string>("");

  const getCategory = async () => {
    try {
      const query = await getCategoryService();
      setCategories(query);
    } catch (error) {
      setCategories([]);
      console.error(error);
    }
  };

  const [formData, setFormData] = useState({
    titre: "",
    description: "",
    lieu: "",
    date_debut: "",
    date_fin: "",
    tarif: 0,
    unite: "",
    categoryId: "",
    compensationType: "",
  });

  useEffect(() => {
    getCategory();
  }, []);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: name === "tarif" ? Number(value) : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      const query = await createServices(formData);

      if (query.success) {
        setSuccess("Service créé avec succès !");
        setError("");

        setFormData({
          titre: "",
          description: "",
          lieu: "",
          date_debut: "",
          date_fin: "",
          tarif: 0,
          unite: "",
          categoryId: "",
          compensationType: "",
        });

        setTimeout(() => {
          window.location.reload();
        }, 1000);
      } else {
        setError(
          query.message || "Une erreur s'est produite, veuillez réessayer."
        );
        setSuccess("");
      }
    } catch (error) {
      const err = error as AxiosError;
      console.error(err);

      if (err.response?.status === 400) {
        setError("Données invalides. Veuillez vérifier les champs.");
      } else {
        setError("Une erreur est survenue. Veuillez réessayer.");
      }
      setSuccess("");
    }
  };

  return (
    <div>
      {error && <Error message={error} />}
      {success && <Success message={success} />}
      <form
        onSubmit={handleSubmit}
        className="modal-form extended-form p-4 bg-white rounded shadow-sm"
      >
        <div className="d-flex align-items-center justify-content-between mb-4">
          <h5 className="text-primary fw-bold mb-0">
            Créer un nouveau service
          </h5>
        </div>

        <div className="row g-4">
          <div className="col-md-6">
            <div className="form-floating">
              <input
                type="text"
                className="form-control"
                name="titre"
                value={formData.titre}
                onChange={handleChange}
                placeholder="Titre"
                required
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
                value={formData.lieu}
                onChange={handleChange}
                placeholder="Lieu"
                required
              />
              <label className="text-secondary">Lieu</label>
            </div>
          </div>

          <div className="col-12">
            <div className="form-floating">
              <textarea
                className="form-control"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Description"
                style={{ height: "120px" }}
                required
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
                value={formData.date_debut}
                onChange={handleChange}
                placeholder="Date de début"
                required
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
                value={formData.date_fin}
                onChange={handleChange}
                placeholder="Date de fin"
                required
              />
              <label className="text-secondary">Date de fin</label>
            </div>
          </div>

          {/* Compensation Type */}
          <div className="col-12">
            <div className="form-floating">
              <select
                className="form-select"
                name="compensationType"
                value={formData.compensationType}
                onChange={handleChange}
                required
              >
                <option value="">Choisir un type de compensation</option>
                <option value="MONETAIRE">Compensation monétaire</option>
                <option value="SERVICE">Échange de service</option>
                <option value="NON_RÉMUNÉRÉ">Non rémunéré</option>
              </select>
              <label className="text-secondary">Type de compensation</label>
            </div>
          </div>

          {formData.compensationType === "MONETAIRE" && (
            <>
              <div className="col-md-6">
                <div className="form-floating">
                  <input
                    type="number"
                    className="form-control"
                    name="tarif"
                    value={formData.tarif}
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
                    value={formData.unite}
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
              value={formData.categoryId}
              onChange={handleChange}
              required
            >
              <option value="">Choisir une catégorie</option>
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
            Créer le service
          </button>
        </div>
      </form>
    </div>
  );
}
