import { useEffect, useState } from "react";
import "../../../assets/styles/event/modalEvent.css";
import { useDropzone } from "react-dropzone";
import { getCategoryEvent } from "../../../api/categories";
import { createEvents } from "../../../api/events";
import { Category } from "../../../assets/ts/interfaces";
import Success from "../../bacics/Success";
import Error from "../../bacics/Error";
import { AxiosError } from "axios";

export default function ModalCreateEvent() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [error, setError] = useState<string>("");
  const [success, setSuccess] = useState<string>("");

  const getCategory = async () => {
    try {
      const query = await getCategoryEvent();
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
    date: "",
    date_limite: "",
    max_participants: 10,
    categoryId: "",
    image: null as File | null,
  });

  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const { getRootProps: getRootPropsFile, getInputProps: getInputPropsFile } =
    useDropzone({
      accept: { "image/png": [".png", ".jpg"] },
      maxFiles: 1,
      onDrop: (acceptedFiles) => {
        const file = acceptedFiles[0];
        if (file) {
          setFormData((prev) => ({ ...prev, image: file }));
          setImagePreview(URL.createObjectURL(file));
        }
      },
    });

  useEffect(() => {
    getCategory();
    return () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview);
    };
  }, [imagePreview]);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      const data = new FormData();
      for (const key in formData) {
        const value = formData[key as keyof typeof formData];
        if (value !== null) {
          if (value instanceof File) {
            data.append(key, value);
          } else {
            data.append(key, String(value));
          }
        }
      }

      const query = await createEvents(data);

      if (query.success) {
        setSuccess("Événement créé avec succès !");
        setError("");

        setFormData({
          titre: "",
          description: "",
          lieu: "",
          date: "",
          date_limite: "",
          max_participants: 10,
          categoryId: "",
          image: null,
        });

        setImagePreview(null);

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
            Créer un nouveau événement
          </h5>
          <button type="button" className="btn-icon" {...getRootPropsFile()}>
            <input {...getInputPropsFile()} style={{ display: "none" }} />
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              fill="#0d6efd"
              className="bi bi-camera"
              viewBox="0 0 16 16"
            >
              <path d="M9.5 2a.5.5 0 0 1 .5.5V3h2.5A1.5 1.5 0 0 1 14 4.5v7A1.5 1.5 0 0 1 12.5 13H3.5A1.5 1.5 0 0 1 2 11.5v-7A1.5 1.5 0 0 1 3.5 3H6v-.5a.5.5 0 0 1 .5-.5h3zM3.5 4a.5.5 0 0 0-.5.5V5h10v-.5a.5.5 0 0 0-.5-.5h-8zm8.5 8a.5.5 0 0 0 .5-.5v-6H3v6a.5.5 0 0 0 .5.5h8z" />
              <path d="M8 6a2 2 0 1 1 0 4 2 2 0 0 1 0-4z" />
            </svg>
          </button>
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
              <label className="text-secondary">Titre de l'événement</label>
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
                name="date"
                value={formData.date}
                onChange={handleChange}
                placeholder="Date"
                required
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
                value={formData.date_limite}
                onChange={handleChange}
                placeholder="Date limite"
                required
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
                value={formData.max_participants}
                onChange={handleChange}
                placeholder="Participants"
                min={1}
                required
              />
              <label className="text-secondary">Max participants</label>
            </div>
          </div>

          <div className="col-md-6">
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

          {imagePreview && (
            <div className="col-12">
              <label className="form-label fw-semibold">
                Aperçu de l’image :
              </label>
              <div className="img-preview-container text-center border rounded p-2 bg-light">
                <img
                  src={imagePreview}
                  alt="Aperçu"
                  className="img-fluid rounded shadow"
                  style={{ maxHeight: "200px", objectFit: "cover" }}
                />
              </div>
            </div>
          )}
        </div>

        <div className="text-end mt-4">
          <button
            type="submit"
            className="btn btn-outline-primary btn-submit px-4 py-2 shadow-sm"
          >
            Créer l'événement
          </button>
        </div>
      </form>
    </div>
  );
}
