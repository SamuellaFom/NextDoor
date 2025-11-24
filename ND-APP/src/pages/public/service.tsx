import "../../assets/styles/service/service.css";
import { useState, useEffect } from "react";
import { CardService } from "../../components/public/services/cardService";
import { Service } from "../../assets/ts/interfaces";
import { getServices, getService } from "../../api/services";
import { ModalService } from "../../components/public/services/modalService";
import { getCategoryService } from "../../api/categories";
import { Category } from "../../assets/ts/interfaces";
import Pagination from "../../components/bacics/ Pagination";
import Error from "../../components/bacics/Error";
import { Filters } from "../../assets/ts/interfaces";
import FloatingActionButton from "../../components/bacics/ActionButton";
import { ModalCreate } from "../../components/public/modalCreate";
import { openModal } from "../../assets/ts/tools";
import { useSearchParams } from "react-router-dom";

function Services() {
  const [services, setServices] = useState<Service[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string>("");
  const [service, setService] = useState<Service | null>(null);
  const [searchParams] = useSearchParams();
  const prefix = import.meta.env.VITE_APP_PREFIXE;

  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });

  const [filters, setFilters] = useState<Filters>({
    categoryId: "",
    dateStart: "",
    dateEnd: "",
    globalFilter: "",
  });

  const [pendingFilters, setPendingFilters] = useState<Filters>(filters);

  useEffect(() => {
    (async () => {
      try {
        const data = await getCategoryService();
        setCategories(data);
      } catch (e) {
        console.error("Erreur lors du chargement des catégories :", e);
      }
    })();
  }, []);

  const fetchServices = async () => {
    setIsLoading(true);
    try {
      const response = await getServices({
        page: pagination.page,
        limit: pagination.limit,
        categoryId: filters.categoryId || undefined,
        startDate: filters.dateStart || undefined,
        endDate: filters.dateEnd || undefined,
        globalFilter: filters.globalFilter || undefined,
      });

      setServices(response.data);
      setPagination((prev) => ({
        ...prev,
        total: response.meta.total,
        totalPages: response.meta.totalPages,
      }));
      setError("");
    } catch (e) {
      console.error(e);
      setError("Erreur lors du chargement des services.");
      setServices([]);
      setPagination((prev) => ({ ...prev, total: 0, totalPages: 0 }));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (
      searchParams.get("serviceId") !== undefined &&
      searchParams.get("serviceId") !== null
    ) {
      const fetchService = async () => {
        try {
          const serviceId = searchParams.get("serviceId");
          if (!serviceId) return;
          const query = await getService(serviceId);

          if (query.success) {
            setService(query.data);
            openModal("modalService");
          }
        } catch (error) {
          console.log(error);
        }
      };

      fetchService();
    }

    fetchServices();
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
      <h2 className="h2 fw-bold mb-4 text-center">Services disponibles</h2>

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
          name="categoryId"
          className="form-select rounded"
          value={pendingFilters.categoryId}
          onChange={handleFilterChange}
          style={{ maxWidth: "260px" }}
        >
          <option value="">Toutes catégories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.nom}
            </option>
          ))}
        </select>

        <input
          type="date"
          name="dateStart"
          className="form-control rounded"
          value={pendingFilters.dateStart}
          onChange={handleFilterChange}
          aria-label="Date début"
          style={{ maxWidth: "170px" }}
        />

        <input
          type="date"
          name="dateEnd"
          className="form-control rounded"
          value={pendingFilters.dateEnd}
          onChange={handleFilterChange}
          aria-label="Date fin"
          style={{ maxWidth: "170px" }}
        />

        <button
          type="button"
          className="btn btn-primary btn-sm px-4 fw-semibold"
          onClick={handleSearchSubmit}
        >
          Rechercher
        </button>
      </div>

      {isLoading ? (
        <div className="d-flex justify-content-center align-items-center my-5">
          <div
            className="spinner-border text-primary"
            role="status"
            aria-hidden="true"
          ></div>
          <span className="ms-2 fw-semibold">Chargement en cours...</span>
        </div>
      ) : error ? (
        <div className="mx-auto mt-4" style={{ maxWidth: "500px" }}>
          <Error message={error} />
        </div>
      ) : services.length === 0 ? (
        <div className="alert alert-warning text-center my-5" role="alert">
          <i className="bi bi-info-circle-fill me-2"></i>
          Aucun service trouvé.
        </div>
      ) : (
        <div
          className="d-grid gap-4 mt-4"
          style={{
            gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
          }}
        >
          {services.map((service) => (
            <CardService
              key={service.id}
              service={service}
              onSelectService={() => setService(service)}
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
      <ModalService data_service={service} path={`${prefix}/services`} />
      <ModalCreate />
      <FloatingActionButton
        onClick={() => {
          openModal("createModal");
        }}
      />
    </div>
  );
}

export default Services;
