import {
  MaterialReactTable,
  useMaterialReactTable,
} from "material-react-table";
import { useEffect, useState, useMemo } from "react";
import { columnsSantion } from "../../components/admin/sanctions/columnSanction";
import { getSanctions, deleteSanction } from "../../api/sanctions";
import { ModalCreateSanction } from "../../components/admin/sanctions/modalCreate";
import { openModal } from "../../assets/ts/tools";
import { useNavigate } from "react-router-dom";

export function SanctionTable() {
  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  const columns = useMemo(() => columnsSantion(navigate), []);

  const getSanctionsData = async () => {
    setIsLoading(true);
    try {
      const response = await getSanctions();
      setData(response);
    } catch (error) {
      console.error("Erreur lors du chargement des sanctions :", error);
      setData([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    getSanctionsData();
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
                "Êtes-vous sûr de vouloir supprimer cette sanction ?"
              )
            ) {
              const id = Number(row.original.id);
              deleteSanction(id);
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
        Gestion des sanctions utilisateurs
      </h2>

      <div className="text-end mb-3">
        <button
          className="btn btn-sm btn-outline-dark"
          onClick={() => {
            openModal("ModalCreateSanction");
          }}
        >
          + Ajouter une sanction
        </button>
      </div>

      <MaterialReactTable table={table} />
      <ModalCreateSanction />
    </div>
  );
}
