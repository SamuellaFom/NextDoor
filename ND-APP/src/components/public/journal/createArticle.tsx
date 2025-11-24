import { useState } from "react";
import { createArticle } from "../../../api/journal";
import Success from "../../bacics/Success";
import Error from "../../bacics/Error";
import { useDropzone } from "react-dropzone";

export default function CreateArticle() {
  const [formData, setFormData] = useState({
    title: "",
    content: "",
    image: null as File | null,
  });
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const data = new FormData();
      data.append("title", formData.title);
      data.append("content", formData.content);
      if (formData.image) {
        data.append("image", formData.image);
      }

      const query = await createArticle(data);
      if (query.success) {
        setSuccess("Article créé avec succès !");
        setError("");
        setFormData({ title: "", content: "", image: null });
        setImagePreview(null);
        setTimeout(() => window.location.reload(), 1000);
      } else {
        setError(query.message || "Erreur inattendue.");
        setSuccess("");
      }
    } catch {
      setError("Erreur lors de la création.");
      setSuccess("");
    }
  };

  return (
    <div>
      {error && <Error message={error} />}
      {success && <Success message={success} />}
      <form onSubmit={handleSubmit} className="p-3 bg-white rounded shadow-sm">
        <div className="mb-3">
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
          <input
            type="text"
            className="form-control"
            placeholder="Titre"
            name="title"
            value={formData.title}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, title: e.target.value }))
            }
            required
          />
        </div>
        <div className="mb-3">
          <textarea
            className="form-control"
            placeholder="Contenu"
            name="content"
            value={formData.content}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, content: e.target.value }))
            }
            rows={5}
            required
          />
        </div>

        {imagePreview && (
          <div className="mb-3">
            <label className="form-label">Aperçu de l’image :</label>
            <div className="text-center">
              <img
                src={imagePreview}
                alt="Aperçu"
                style={{
                  maxWidth: "100%",
                  maxHeight: "200px",
                  borderRadius: "8px",
                }}
              />
            </div>
          </div>
        )}
        <div className="d-grid">
          <button type="submit" className="btn btn-primary">
            Créer l'article
          </button>
        </div>
      </form>
    </div>
  );
}
