import "../../assets/styles/service/service.css";
import { useState, useEffect } from "react";
import { CardTroc } from "../../components/public/trocs/cardTroc";
import { Troc, Filters, possibleEtats } from "../../assets/ts/interfaces";
import { getTroc, getTrocs } from "../../api/trocs";
import { ModalTroc } from "../../components/public/trocs/modalTroc";
import Pagination from "../../components/bacics/ Pagination";
import Error from "../../components/bacics/Error";
import FloatingActionButton from "../../components/bacics/ActionButton";
import { ModalCreate } from "../../components/public/modalCreate";
import { openModal } from "../../assets/ts/tools";
import { useSearchParams } from "react-router-dom";

export function Trocs() {
  const [trocs, setTrocs] = useState<Troc[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string>("");
  const [troc, setTroc] = useState<Troc | null>(null);
  const [searchParams] = useSearchParams();
  const prefix = import.meta.env.VITE_APP_PREFIXE;

  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });

  const [filters, setFilters] = useState<Filters>({
    etat: "",
    globalFilter: "",
  });

  const [pendingFilters, setPendingFilters] = useState<Filters>(filters);

  const fetchTrocs = async () => {
    setIsLoading(true);
    try {
      const response = await getTrocs({
        page: pagination.page,
        limit: pagination.limit,
        etat: filters.etat || undefined,
        globalFilter: filters.globalFilter || undefined,
      });

      setTrocs(response.data);
      setPagination((prev) => ({
        ...prev,
        total: response.meta.total,
        totalPages: response.meta.totalPages,
      }));
      setError("");
    } catch (e) {
      console.error(e);
      setError("Erreur lors du chargement des trocs.");
      setTrocs([]);
      setPagination((prev) => ({ ...prev, total: 0, totalPages: 0 }));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (
      searchParams.get("trocId") !== undefined &&
      searchParams.get("trocId") !== null
    ) {
      const fetchTroc = async () => {
        try {
          const trocId = searchParams.get("trocId");
          if (!trocId) return;
          const query = await getTroc(trocId);

          if (query.success) {
            setTroc(query.data);
            openModal("modalTroc");
          }
        } catch (error) {
          console.log(error);
        }
      };

      fetchTroc();
    }

    fetchTrocs();
  }, [pagination.page, pagination.limit, filters]);

  const handleFilterChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setPendingFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleSearchSubmit = () => {
    setFilters(pendingFilters);
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const handlePageChange = (page: number) => {
    setPagination((prev) => ({ ...prev, page }));
  };

  const handlePageSizeChange = (limit: number) => {
    setPagination((prev) => ({
      ...prev,
      page: 1,
      limit,
    }));
  };

  return (
    <div className="container my-4">
      <h2 className="h2 fw-bold mb-4 text-center">Annonces de Troc</h2>

      <div className="search-container d-flex align-items-center gap-3 mt-4 p-3 rounded shadow-sm bg-white">
        <div className="input-group rounded search-bar bg-light">
          <input
            name="globalFilter"
            type="text"
            className="form-control border-0 bg-transparent"
            placeholder="Rechercher..."
            aria-label="Rechercher"
            value={pendingFilters.globalFilter}
            onChange={handleFilterChange}
          />
          <span className="input-group-text bg-transparent border-0">
            <i className="bi bi-search"></i>
          </span>
        </div>

        <select
          name="etat"
          className="form-select rounded"
          value={pendingFilters.categoryId}
          onChange={handleFilterChange}
          style={{ maxWidth: "250px" }}
        >
          <option value="">Toutes états</option>
          {possibleEtats.map((etat) => (
            <option key={etat} value={etat}>
              {etat}
            </option>
          ))}
        </select>

        <button
          type="button"
          className="btn btn-primary px-4 btn-sm fw-semibold"
          onClick={handleSearchSubmit}
        >
          Rechercher
        </button>
      </div>

      {isLoading ? (
        <div className="d-flex justify-content-center align-items-center my-5">
          <div className="spinner-border text-primary" role="status" />
          <span className="ms-2 fw-semibold">Chargement en cours...</span>
        </div>
      ) : error ? (
        <div className="mx-auto mt-4" style={{ maxWidth: "500px" }}>
          <Error message={error} />
        </div>
      ) : trocs.length === 0 ? (
        <div className="alert alert-warning text-center my-5" role="alert">
          <i className="bi bi-info-circle-fill me-2"></i>
          Aucun troc trouvé.
        </div>
      ) : (
        <div
          className="d-grid gap-4 mt-4"
          style={{
            gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
          }}
        >
          {trocs.map((troc) => (
            <CardTroc
              key={troc.id}
              troc={troc}
              onSelectTroc={() => setTroc(troc)}
            />
          ))}
        </div>
      )}

      <Pagination
        currentPage={pagination.page}
        totalPages={pagination.totalPages}
        pageSize={pagination.limit}
        onPageChange={handlePageChange}
        onPageSizeChange={handlePageSizeChange}
      />

      <ModalTroc data_troc={troc} path={`${prefix}/trocs`} />
      <ModalCreate />
      <FloatingActionButton
        onClick={() => {
          openModal("createModal");
        }}
      />
    </div>
  );
}

export default Trocs;
