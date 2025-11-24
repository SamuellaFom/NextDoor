import {
  MaterialReactTable,
  useMaterialReactTable,
} from "material-react-table";
import { useEffect, useState, useMemo } from "react";
import { getTrocsAdmin, deleteTroc } from "../../api/trocs";
import { columnsTroc } from "../../components/admin/trocs/columnTroc";
import { useNavigate } from "react-router-dom";

export function TrocTable() {
  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  const columns = useMemo(() => columnsTroc(navigate), []);

  const getEventsData = async () => {
    setIsLoading(true);
    try {
      const response = await getTrocsAdmin();
      setData(response.data || []);
    } catch (error) {
      console.error("Erreur lors du chargement des trocs :", error);
      setData([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    getEventsData();
  }, []);

  const table = useMaterialReactTable({
    columns,
    data,
    state: { isLoading },
    initialState: { density: "compact" },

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
    renderRowActions: ({ row }) => (
      <div className="d-flex">
        <i
          className="bi bi-trash3-fill text-danger"
          role="button"
          title="Supprimer"
          onClick={() => {
            if (
              window.confirm(
                "Êtes-vous sûr de vouloir supprimer cet evenement ?"
              )
            ) {
              deleteTroc(row.original.id);
              setTimeout(() => {
                window.location.reload();
              }, 500);
            }
          }}
        />
      </div>
    ),
  });

  return (
    <div className="bg-white">
      <h2 className="mb-4 fw-semibold text-dark text-center">
        Gestion des Trocs
      </h2>
      <MaterialReactTable table={table} />
    </div>
  );
}
