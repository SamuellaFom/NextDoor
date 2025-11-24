import "../../assets/styles/header.css";
import React from "react";

export const SearchBar: React.FC = () => {
  return (
    <div className="search-container d-flex align-items-center gap-3 mt-4 mx-auto p-3 rounded shadow-sm">
      <div className="input-group rounded search-bar bg-light">
        <input
          type="text"
          className="form-control border-0 bg-transparent"
          placeholder="Rechercher..."
          aria-label="Rechercher"
        />
        <span className="input-group-text bg-transparent border-0">
          <i className="bi bi-search"></i>
        </span>
      </div>

      <button className="btn btn-light d-flex align-items-center px-4">
        <strong>Filtres</strong>
        <i className="bi bi-chevron-down ms-2"></i>
      </button>

      <button className="btn btn-primary px-4 fw-semibold">Rechercher</button>
    </div>
  );
};

