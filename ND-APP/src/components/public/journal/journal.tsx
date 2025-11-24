import { openModal } from "../../../assets/ts/tools.ts";
import FloatingActionButton from "../../bacics/ActionButton.tsx";
import { ModalCreateArticle } from "./modalJournal.tsx";
import { getJournals } from "../../../api/journal/index.ts";
import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Article } from "../../../assets/ts/interfaces.ts";
import Error from "../../bacics/Error.tsx";
import { createComment } from "../../../api/journal/index.ts";

const Journal = () => {
  const [journals, setJournals] = useState<Article[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string>("");
  const [commentErrors, setCommentErrors] = useState<Record<string, string>>(
    {}
  );
  const [searchParams] = useSearchParams();

  const [commentInputs, setCommentInputs] = useState<Record<string, string>>(
    {}
  );

  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });

  const fetchJournals = async () => {
    setIsLoading(true);
    try {
      const response = await getJournals();
      setJournals(response.data);
      setPagination((prev) => ({
        ...prev,
        total: response.meta.total,
        totalPages: response.meta.totalPages,
      }));
      setError("");
    } catch (e) {
      console.error(e);
      setError("Erreur lors du chargement des Journals");
      setJournals([]);
      setPagination((prev) => ({ ...prev, total: 0, totalPages: 0 }));
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddComment = async (id: string) => {
    const rawContent = commentInputs[id];
    const content = rawContent?.trim();

    if (!content) {
      setCommentErrors((prev) => ({
        ...prev,
        [id]: "Le commentaire ne peut pas être vide.",
      }));
      return;
    }

    try {
      const query = await createComment(id, { content });

      if (query.success) {
        setCommentInputs((prev) => ({ ...prev, [id]: "" }));
        setCommentErrors((prev) => ({ ...prev, [id]: "" }));
        fetchJournals();
      } else {
        setCommentErrors((prev) => ({
          ...prev,
          [id]: query.message || "Erreur lors de l’ajout du commentaire.",
        }));
      }
    } catch (err: any) {
      console.error("Erreur Axios :", err);
      setCommentErrors((prev) => ({
        ...prev,
        [id]: err.response?.data?.message || "Erreur serveur.",
      }));
    }
  };

  useEffect(() => {
    fetchJournals();
  }, [pagination.page, pagination.limit, searchParams]);

  return (
    <div className="container my-4">
      <h2 className="text-center">Bienvenue sur le Journal</h2>
      <p className="text-center">
        Ici, vous pourrez publier et consulter des articles.
      </p>

      {isLoading ? (
        <div className="d-flex justify-content-center align-items-center my-5">
          <div className="spinner-border text-primary" role="status" />
          <span className="ms-2 fw-semibold">Chargement en cours...</span>
        </div>
      ) : error ? (
        <div className="mx-auto mt-4" style={{ maxWidth: "500px" }}>
          <Error message={error} />
        </div>
      ) : journals.length === 0 ? (
        <div className="alert alert-warning text-center my-5" role="alert">
          <i className="bi bi-info-circle-fill me-2"></i>
          Aucun événement trouvé
        </div>
      ) : (
        journals.map((journal) => (
          <div
            key={journal._id}
            className="card mb-4 border-0 shadow-sm rounded-3 overflow-hidden bg-white"
            style={{ maxWidth: "600px", margin: "0 auto" }}
          >
            {journal.image && (
              <img src={journal.image} alt="Illustration" className="w-100" />
            )}

            <div className="card-body">
              <small className="text-muted">
                {new Date(journal.createdAt).toLocaleDateString()}
              </small>
              <p className="card-text mt-3">{journal.content}</p>

              <div className="border-top pt-3 mt-4">
                <h6 className="text-muted mb-2">Commentaires</h6>
                <ul
                  className="list-unstyled"
                  style={{ maxHeight: "200px", overflowY: "auto" }}
                >
                  {(journal.comments || []).map((c, i) => (
                    <li key={i} className="d-flex mb-3">
                      <div className="me-3">
                        <img
                          src={`https://ui-avatars.com/api/?name=Anonyme&background=random&size=32`}
                          alt="avatar"
                          className="rounded-circle"
                          width="32"
                          height="32"
                        />
                      </div>
                      <div className="bg-light rounded px-3 py-2 w-100 shadow-sm">
                        <div className="d-flex justify-content-between">
                          <strong className="me-2">Anonyme</strong>
                          <small className="text-muted">
                            {c.createdAt
                              ? new Date(c.createdAt).toLocaleDateString()
                              : ""}
                          </small>
                        </div>
                        <p className="mb-0 text-dark small">{c.content}</p>
                      </div>
                    </li>
                  ))}
                </ul>

                {commentErrors[journal._id] && (
                  <div className="mt-2">
                    <Error message={commentErrors[journal._id]} />
                  </div>
                )}

                <div className="d-flex align-items-center mt-3">
                  <input
                    type="text"
                    className="form-control form-control-sm me-2"
                    placeholder="Ajouter un commentaire..."
                    value={commentInputs[journal._id] || ""}
                    onChange={(e) =>
                      setCommentInputs((prev) => ({
                        ...prev,
                        [journal._id]: e.target.value,
                      }))
                    }
                  />
                  <button
                    className="btn btn-sm btn-outline-primary"
                    onClick={() => handleAddComment(journal._id)}
                  >
                    Envoyer
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))
      )}

      <FloatingActionButton onClick={() => openModal("createArticleModal")} />
      <ModalCreateArticle />
    </div>
  );
};

export default Journal;
