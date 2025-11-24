import Error from "../../components/bacics/Error";
import Success from "../../components/bacics/Success";
import { createUser } from "../../api/users";
import { getVilles } from "../../api/villes";
import { getQuartiers } from "../../api/quartiers";
import { useEffect, useState } from "react";
import {
  RegisterUserRequest,
  Ville,
  Quartier,
} from "../../assets/ts/interfaces";
import { AxiosError } from "axios";
import "../../assets/styles/login.css";

const Register = () => {
  const [step, setStep] = useState<number>(1);
  const [error, setError] = useState<string>("");
  const [success, setSuccess] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");
  //const [message, setMessage] = useState<string | null>(null);
  const [villes, setVilles] = useState<Ville[]>([]);
  const [quartiers, setQuartiers] = useState<Quartier[]>([]);
  const [villeSelectionnee, setVilleSelectionnee] = useState<boolean>(false);
  const [filters, setFilters] = useState({ globalFilter: "" });
  const [formData, setFormData] = useState<RegisterUserRequest>({
    nom: "",
    prenom: "",
    email: "",
    password: "",
    avatar: null,
    adresse: "",
    villeId: 0,
    quartierId: 0,
  });

  useEffect(() => {
    const fetchVilles = async () => {
      try {
        const villesData = await getVilles(filters);
        setVilles(villesData);
      } catch {
        setError("Erreur lors du chargement des villes");
      }
    };
    fetchVilles();
  }, [filters]);

  useEffect(() => {
    if (!formData.villeId) return;
    setQuartiers([]);
    const fetchQuartiers = async () => {
      try {
        const quartiersData = await getQuartiers(formData.villeId);
        setQuartiers(quartiersData);
      } catch {
        setError("Erreur lors du chargement des quartiers");
      }
    };
    fetchQuartiers();
  }, [formData.villeId]);

  useEffect(() => {
    if (villeSelectionnee && quartiers.length > 0) {
      setStep(2);
      setVilleSelectionnee(false);
    }
  }, [quartiers, villeSelectionnee]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.password !== confirmPassword) {
      setError("Les mots de passe ne correspondent pas");
      return;
    }

    const data = new FormData();
    data.append("nom", formData.nom);
    data.append("prenom", formData.prenom);
    data.append("email", formData.email);
    data.append("password", formData.password);
    data.append("adresse", formData.adresse);
    data.append("villeId", formData.villeId.toString());
    data.append("quartierId", formData.quartierId.toString());
    if (formData.avatar) {
      data.append("avatar", formData.avatar);
    }

    try {
      const res = await createUser(data);
      if (res.success) {
        setSuccess("Inscription réussie !");
        setError("");
        setTimeout(() => {
          window.location.href = `${import.meta.env.VITE_APP_PREFIXE}/login`;
        }, 1000);
      } else {
        setError(res.message || "Erreur lors de l'inscription");
        setSuccess("");
      }
    } catch (error) {
      const err = error as AxiosError;
      setSuccess("");
      if (err.response?.status === 400) {
        setError("Informations invalides");
      } else if (err.response?.status === 409) {
        setError("L'utilisateur existe déjà");
      } else {
        setError("Erreur inattendue");
      }
    }
  };

  return (
    <div className="message-container m-3 p-3">
      {error && <Error message={error} />}
      {success && <Success message={success} />}

      <form className="form-signin m-auto" onSubmit={handleSubmit}>
        <h1 className="h3 mb-4 fw-normal text-center w-100">Inscription</h1>

        {step === 1 && (
          <>
            <h5 className="mb-4 text-center">Choisissez votre ville</h5>

            <div className="input-group rounded search-bar bg-light mb-3">
              <input
                type="text"
                className="form-control border-0 bg-transparent"
                placeholder="Rechercher..."
                value={filters.globalFilter}
                onChange={(e) =>
                  setFilters({ ...filters, globalFilter: e.target.value })
                }
              />
              <span className="input-group-text bg-transparent border-0">
                <i className="bi bi-search" />
              </span>
            </div>

            <div
              className="row g-3 overflow-auto px-1"
              style={{ maxHeight: "500px" }}
            >
              {villes.length > 0 ? (
                villes.map((ville) => (
                  <div className="col-12 col-sm-6 col-md-4" key={ville.id}>
                    <div
                      className={`card h-100 shadow-sm cursor-pointer border-2 ${
                        formData.villeId === ville.id
                          ? "border-primary bg-light"
                          : "border-light"
                      }`}
                      onClick={() => {
                        setFormData({
                          ...formData,
                          villeId: ville.id,
                          quartierId: 0,
                        });
                        setVilleSelectionnee(true);
                      }}
                      style={{ transition: "0.2s ease", minHeight: "100px" }}
                    >
                      <div className="card-body d-flex align-items-center justify-content-center text-center">
                        <h6 className="card-title mb-0">{ville.nom}</h6>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center text-muted">
                  Aucune ville disponible
                </div>
              )}
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <h5 className="mb-4 text-center">Choisissez votre quartier</h5>

            <div
              className="row g-3 overflow-auto px-1"
              style={{ maxHeight: "500px" }}
            >
              {quartiers.length > 0 ? (
                quartiers.map((quartier) => (
                  <div className="col-12 col-sm-6" key={quartier.id}>
                    <div
                      className={`card h-100 shadow-sm cursor-pointer border-2 ${
                        formData.quartierId === quartier.id
                          ? "border-primary bg-light"
                          : "border-light"
                      }`}
                      onClick={() =>
                        setFormData({ ...formData, quartierId: quartier.id })
                      }
                      style={{ transition: "0.2s ease", minHeight: "100px" }}
                    >
                      <div className="card-body d-flex align-items-center justify-content-center text-center">
                        <h6 className="card-title mb-0">{quartier.nom}</h6>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center text-muted">
                  Aucun quartier disponible
                </div>
              )}
            </div>

            <div className="mt-4 d-flex justify-content-between">
              <button
                className="btn btn-outline-secondary"
                type="button"
                onClick={() => {
                  setStep(1);
                  setFormData({ ...formData, quartierId: 0 });
                }}
              >
                ← Retour
              </button>

              <button
                className="btn btn-primary"
                type="button"
                disabled={!formData.quartierId}
                onClick={() => setStep(3)}
              >
                Suivant →
              </button>
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <div className="mb-3">
              <label htmlFor="avatar" className="form-label">
                Avatar
              </label>
              {formData.avatar && (
                <div className="m-2 d-flex justify-content-center">
                  <img
                    src={URL.createObjectURL(formData.avatar)}
                    alt="Avatar preview"
                    className="img-thumbnail"
                    style={{
                      width: "100px",
                      height: "100px",
                      objectFit: "cover",
                    }}
                  />
                </div>
              )}
              <input
                type="file"
                className="form-control"
                id="avatar"
                accept="image/*"
                onChange={(e) =>
                  e.target.files &&
                  setFormData({ ...formData, avatar: e.target.files[0] })
                }
              />
              <div className="invalid-feedback">
                Veuillez télécharger une image valide.
              </div>
            </div>

            <div className="form-floating mb-3">
              <input
                type="text"
                className="form-control"
                id="nom"
                value={formData.nom}
                onChange={(e) =>
                  setFormData({ ...formData, nom: e.target.value })
                }
                required
              />
              <label htmlFor="nom">Nom</label>
              <div className="invalid-feedback">Veuillez entrer votre nom.</div>
            </div>

            <div className="form-floating mb-3">
              <input
                type="text"
                className="form-control"
                id="prenom"
                value={formData.prenom}
                onChange={(e) =>
                  setFormData({ ...formData, prenom: e.target.value })
                }
                required
              />
              <label htmlFor="prenom">Prénom</label>
              <div className="invalid-feedback">
                Veuillez entrer votre prénom.
              </div>
            </div>

            <div className="form-floating mb-3">
              <input
                type="email"
                className="form-control"
                id="email"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                required
                pattern="^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$"
              />
              <label htmlFor="email">Email</label>
              <div className="invalid-feedback">
                Veuillez entrer un email valide.
              </div>
            </div>

            <div className="form-floating mb-3">
              <input
                type="password"
                className="form-control"
                id="password"
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
                required
                minLength={6}
              />
              <label htmlFor="password">Mot de passe</label>
              <div className="invalid-feedback">
                Le mot de passe doit comporter au moins 6 caractères.
              </div>
            </div>

            <div className="form-floating mb-3">
              <input
                type="password"
                className="form-control"
                id="confirmPassword"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={6}
              />
              <label htmlFor="confirmPassword">Confirmation mot de passe</label>
              <div className="invalid-feedback">
                Les mots de passe ne correspondent pas.
              </div>
            </div>

            <div className="form-floating mb-3">
              <input
                type="text"
                className="form-control"
                id="adresse"
                value={formData.adresse}
                onChange={(e) =>
                  setFormData({ ...formData, adresse: e.target.value })
                }
                required
              />
              <label htmlFor="adresse">Adresse</label>
              <div className="invalid-feedback">
                Veuillez entrer une adresse.
              </div>
            </div>

            <div className="d-flex justify-content-between mb-3">
              <button
                className="btn btn-outline-secondary"
                type="button"
                onClick={() => setStep(2)}
              >
                Retour
              </button>
              <button className="btn btn-success" type="submit">
                S'inscrire
              </button>
            </div>
          </>
        )}
      </form>
    </div>
  );
};

export default Register;
