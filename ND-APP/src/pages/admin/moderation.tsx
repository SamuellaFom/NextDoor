import {
  MaterialReactTable,
  useMaterialReactTable,
} from "material-react-table";
import { useEffect, useState, useMemo } from "react";
import { columnsModeration } from "../../components/admin/modearations/columnModeration";
import { getModerations } from "../../api/moderations";
import { useNavigate } from "react-router-dom";

export function ModerationTable() {
  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  const columns = useMemo(() => columnsModeration(navigate), []);

  const getModeration = async () => {
    setIsLoading(true);
    try {
      const response = await getModerations();
      if (response.data) {
        setData(response.data);
      }
    } catch (error) {
      console.error("Erreur lors du chargement des moderations :", error);
      setData([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    getModeration();
  }, []);

  const table = useMaterialReactTable({
    columns,
    data,
    state: {
      isLoading,
    },
    initialState: {
      density: "compact",
    },

    enablePagination: true,
    enableGlobalFilter: true,
    enableFilters: true,
    enableSorting: true,
    globalFilterFn: "includesString",
    enableDensityToggle: false,
    enableFullScreenToggle: false,
    enableStickyHeader: true,
    enableBottomToolbar: true,
    enableTopToolbar: true,
    muiPaginationProps: {
      color: "primary",
      shape: "rounded",
      variant: "outlined",
    },
    paginationDisplayMode: "pages",
    muiTableProps: {
      className: "table-custom",
    },
    renderEmptyRowsFallback: () => (
      <div style={{ padding: "1rem", textAlign: "center" }}>
        Aucune donnée disponible
      </div>
    ),
    enableRowActions: true,
    renderRowActions: () => (
      <>
        <div className="actiondisplay">
          <section>
            <i className="bi bi-trash3-fill text-danger m-2" />
          </section>
        </div>
      </>
    ),
  });

  return (
    <div className=" bg-white">
      <h2 className="mb-4 fw-semibold text-dark text-center">
        Gestion des Modérations
      </h2>
      <MaterialReactTable table={table} />
    </div>
  );
}
