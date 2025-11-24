import "../../assets/styles/service/service.css";
import { useState, useEffect } from "react";
import { CardEvent } from "../../components/public/events/cardEvent";
import { Event } from "../../assets/ts/interfaces";
import { getEvents, getEvent } from "../../api/events";
import { ModalEvent } from "../../components/public/events/modalEvent";
import { getCategoryEvent } from "../../api/categories";
import { Category } from "../../assets/ts/interfaces";
import Pagination from "../../components/bacics/ Pagination";
import Error from "../../components/bacics/Error";
import { Filters } from "../../assets/ts/interfaces";
import FloatingActionButton from "../../components/bacics/ActionButton";
import { openModal } from "../../assets/ts/tools";
import { ModalCreate } from "../../components/public/modalCreate";
import { useSearchParams } from "react-router-dom";

export function Events() {
  const [events, setEvents] = useState<Event[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string>("");
  const [event, setEvent] = useState<Event | null>(null);
  const [searchParams] = useSearchParams();
  const prefix = import.meta.env.VITE_APP_PREFIXE;

  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });

  // faire  statuts
  const [filters, setFilters] = useState<Filters>({
    categoryId: "",
    dateStart: "",
    dateLimited: "",
    max_participants: "",
    globalFilter: "",
  });

  const [pendingFilters, setPendingFilters] = useState<Filters>(filters);

  useEffect(() => {
    (async () => {
      try {
        const data = await getCategoryEvent();
        setCategories(data);
      } catch (e) {
        console.error("Erreur lors du chargement des catégories :", e);
      }
    })();
  }, []);

  const fetchEvents = async () => {
    setIsLoading(true);
    try {
      const response = await getEvents({
        page: pagination.page,
        limit: pagination.limit,
        categoryId: filters.categoryId || undefined,
        startDate: filters.dateStart || undefined,
        dateLimited: filters.dateLimited || undefined,
        max_participants: filters.max_participants || undefined,
        globalFilter: filters.globalFilter || undefined,
      });

      setEvents(response.data);
      setPagination((prev) => ({
        ...prev,
        total: response.meta.total,
        totalPages: response.meta.totalPages,
      }));
      setError("");
    } catch (e) {
      console.error(e);
      setError("Erreur lors du chargement des events");
      setEvents([]);
      setPagination((prev) => ({ ...prev, total: 0, totalPages: 0 }));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (
      searchParams.get("evenementId") !== undefined &&
      searchParams.get("evenementId") !== null
    ) {
      const fetchEvent = async () => {
        try {
          const evenementId = searchParams.get("evenementId");
          if (!evenementId) return;
          const query = await getEvent(evenementId);

          if (query.success) {
            setEvent(query.data);
            openModal("modalEvent");
          }
        } catch (error) {
          console.log(error);
        }
      };

      fetchEvent();
    }

    fetchEvents();
  }, [pagination.page, pagination.limit, filters, searchParams]);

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
      <h2 className="h2 fw-bold mb-4 text-center">Evenements disponibles</h2>

      <div className=" d-flex align-items-center gap-3 mt-4 p-3 rounded shadow-sm bg-white">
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
          aria-label="Date"
          style={{ maxWidth: "170px" }}
        />

        <input
          type="date"
          name="dateLimited"
          className="form-control rounded"
          value={pendingFilters.dateLimited}
          onChange={handleFilterChange}
          aria-label="Date Limite"
          style={{ maxWidth: "170px" }}
        />

        {/* <input
          type="number"
          name="max_participants"
          className="form-control rounded"
          value={pendingFilters.max_participants}
          onChange={handleFilterChange}
          placeholder="Max participants"
          style={{ maxWidth: "100px" }}
        /> */}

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
      ) : events.length === 0 ? (
        <div className="alert alert-warning text-center my-5" role="alert">
          <i className="bi bi-info-circle-fill me-2"></i>
          Aucun evenement trouvé
        </div>
      ) : (
        <div
          className="d-grid gap-4 mt-4"
          style={{
            gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
          }}
        >
          {events.map((event) => (
            <CardEvent
              key={event.id}
              event={event}
              onSelectEvent={() => setEvent(event)}
            />
          ))}
        </div>
      )}

      <FloatingActionButton
        onClick={() => {
          openModal("createModal");
        }}
      />

      <Pagination
        currentPage={pagination.page}
        totalPages={pagination.totalPages}
        pageSize={pagination.limit}
        onPageChange={handlePageChange}
        onPageSizeChange={handlePageSizeChange}
      />
      <ModalCreate />
      <ModalEvent data_event={event} path={`${prefix}/evenements`} />
    </div>
  );
}
