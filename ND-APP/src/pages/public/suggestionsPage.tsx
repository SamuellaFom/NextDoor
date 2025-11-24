import React, { useEffect, useState } from "react";
import { getSuggestions } from "../../api/suggestions";
import { useNavigate } from "react-router-dom";

interface UserSuggestion {
  id: string;
  nom: string;
  prenom: string;
  avatar: string | null;
}

const SuggestionsPage: React.FC = () => {
  const [suggestions, setSuggestions] = useState<UserSuggestion[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchSuggestions = async () => {
      try {
        const response = await getSuggestions();
        setSuggestions(response.data);
      } catch (err) {
        setError("Erreur lors du chargement des suggestions.");
      } finally {
        setLoading(false);
      }
    };

    fetchSuggestions();
  }, []);

  return (
    <div className="container my-5">
      <h2 className="h2 fw-bold mb-4 text-center">Suggestions de connexion</h2>

      {loading && (
        <div className="text-center text-muted">Chargement en cours...</div>
      )}

      {!loading && error && (
        <div className="text-center text-danger">{error}</div>
      )}

      {!loading && !error && suggestions.length === 0 && (
        <div className="text-center text-muted">
          Aucune suggestion disponible pour le moment.
        </div>
      )}

      {!loading && suggestions.length > 0 && (
        <div className="row g-4">
          {suggestions.map((user) => (
            <div key={user.id} className="col-12 col-sm-6 col-md-4">
              <div className="card h-100 shadow-sm border-0 rounded-4 bg-white">
                <div className="card-body text-center d-flex flex-column align-items-center">
                  <img
                    src={user.avatar ?? "/default-avatar.png"}
                    alt={`${user.prenom} ${user.nom}`}
                    className="rounded-circle mb-3"
                    style={{
                      width: "72px",
                      height: "72px",
                      objectFit: "cover",
                    }}
                  />
                  <h5 className="card-title mb-1">
                    {user.prenom} {user.nom}
                  </h5>
                  <p className="text-muted small mb-3">Utilisateur suggéré</p>
                  <button
                    className="btn btn-outline-info btn-sm w-100"
                    onClick={() => {
                      navigate(`/user/${user.id}`);
                    }}
                  >
                    Savoir plus
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SuggestionsPage;
