import { useState } from "react";
import "../../../assets/styles/event/modalEvent.css";
import { createTroc } from "../../../api/trocs";
import Success from "../../bacics/Success";
import Error from "../../bacics/Error";
import { AxiosError } from "axios";
import { possibleEtats } from "../../../assets/ts/interfaces";

export default function ModalCreateTroc() {
  const [formData, setFormData] = useState({
    titre: "",
    description: "",
    objets_offerts: [{ nom: "", etat: "" }],
    objets_recherches: [{ nom: "", etat: "" }],
  });

  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleObjectChange = (
    index: number,
    type: "objets_offerts" | "objets_recherches",
    field: string,
    value: string
  ) => {
    const updated = [...formData[type]];
    updated[index][field] = value;
    setFormData((prev) => ({ ...prev, [type]: updated }));
  };

  const addObjectField = (type: "objets_offerts" | "objets_recherches") => {
    setFormData((prev) => ({
      ...prev,
      [type]: [...prev[type], { nom: "", etat: "" }],
    }));
  };

  const removeObjectField = (
    type: "objets_offerts" | "objets_recherches",
    index: number
  ) => {
    setFormData((prev) => {
      const updatedList = [...prev[type]];
      if (updatedList.length > 1) {
        updatedList.splice(index, 1);
      }
      return { ...prev, [type]: updatedList };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const query = await createTroc(formData);

      if (query.success) {
        setSuccess("Troc créé avec succès !");
        setError("");

        setFormData({
          titre: "",
          description: "",
          objets_offerts: [{ nom: "", etat: "" }],
          objets_recherches: [{ nom: "", etat: "" }],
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
    <div className="modal-form p-4 bg-white rounded shadow-sm">
      {error && <Error message={error} />}
      {success && <Success message={success} />}

      <form onSubmit={handleSubmit}>
        <h5 className="text-primary fw-bold mb-3">Créer un troc</h5>

        <div className="mb-3">
          <input
            type="text"
            className="form-control"
            placeholder="Titre"
            name="titre"
            value={formData.titre}
            onChange={handleChange}
            required
          />
        </div>

        <div className="mb-4">
          <textarea
            className="form-control"
            placeholder="Description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            required
            style={{ height: "100px" }}
          />
        </div>

        <h6 className="fw-semibold">Objets offerts</h6>
        {formData.objets_offerts.map((obj, index) => (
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
                    placeholder={field.charAt(0).toUpperCase() + field.slice(1)}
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

            {formData.objets_offerts.length > 1 && (
              <div className="col-auto">
                <button
                  type="button"
                  className="btn btn-sm btn-outline-danger align-items-center align-items-center gap-1 rounded-pill shadow-s"
                  onClick={() => removeObjectField("objets_offerts", index)}
                  title="Supprimer cet objet"
                >
                  <i className="bi bi-x-lg"></i>
                </button>
              </div>
            )}
          </div>
        ))}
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
        {formData.objets_recherches.map((obj, index) => (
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
                    placeholder={field.charAt(0).toUpperCase() + field.slice(1)}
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
            {formData.objets_recherches.length > 1 && (
              <div className="col-auto">
                <button
                  type="button"
                  className="btn btn-sm btn-outline-danger align-items-center align-items-center gap-1 rounded-pill shadow-s"
                  onClick={() => removeObjectField("objets_recherches", index)}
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

        <button type="submit" className="btn btn-primary">
          Créer le troc
        </button>
      </form>
    </div>
  );
}
