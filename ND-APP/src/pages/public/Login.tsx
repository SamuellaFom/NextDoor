import { login } from "../../api/auth";
import Error from "../../components/bacics/Error";
import Success from "../../components/bacics/Success";
import { useState } from "react";
import { useAuth } from "../../contexts/authContext";
import { LoginUserRequest } from "../../assets/ts/interfaces";
import "../../assets/styles/login.css";
import { useLocation, useNavigate } from "react-router-dom";

const Login = () => {
  const { login: authenticate } = useAuth();
  const [loginData, setLoginData] = useState<LoginUserRequest>({
    email: "",
    password: "",
  });
  const [error, setError] = useState<string>("");
  const [success, setSuccess] = useState<string>("");

  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: Location })?.from?.pathname || "/";

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const query = await login(loginData);

    if (query.success) {
      authenticate();
      setSuccess("Connexion réussie !");
      setError("");

      setTimeout(() => {
        navigate(from, { replace: true });
      }, 1000);
    } else {
      if (query.status === 400) {
        setError("Email ou mot de passe incorrect.");
      } else if (query.status === 403) {
        setError(
          query.message || "Votre compte est bloqué. Contactez le support."
        );
      } else {
        setError(
          query.message || "Une erreur s'est produite, veuillez réessayer."
        );
      }
      setSuccess("");
    }
  };

  return (
    <div className="message-container m-3 p-3">
      {error && <Error message={error} />}
      {success && <Success message={success} />}

      <form className="form-signin w-100 m-auto" onSubmit={handleSubmit}>
        <h1 className="h3 mb-3 fw-normal">Connectez-vous</h1>

        <div className="form-floating mb-3">
          <input
            type="email"
            id="floatingInput"
            className="form-control"
            value={loginData.email}
            onChange={(e) =>
              setLoginData({ ...loginData, email: e.target.value })
            }
          />
          <label htmlFor="floatingInput">Email address</label>
        </div>

        <div className="form-floating mb-3">
          <input
            type="password"
            id="floatingPassword"
            className="form-control"
            value={loginData.password}
            onChange={(e) =>
              setLoginData({ ...loginData, password: e.target.value })
            }
          />
          <label htmlFor="floatingPassword">Password</label>
        </div>

        <div className="text-start my-2 d-flex justify-content-between">
          <a
            href={`${import.meta.env.VITE_APP_PREFIXE}/forgot-password`}
            className="text-info"
          >
            Mot de passe oublié ?
          </a>

          <a
            href={`${import.meta.env.VITE_APP_PREFIXE}/sign-up`}
            className="text-info"
          >
            S'inscrire
          </a>
        </div>

        <button className="btn btn-dark w-100 py-2" type="submit">
          Connexion
        </button>
      </form>
    </div>
  );
};

export default Login;
