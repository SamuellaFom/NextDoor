import {
  MaterialReactTable,
  useMaterialReactTable,
} from "material-react-table";
import { useEffect, useState, useMemo } from "react";
import { columnsUsers } from "../../components/admin/users/columnUsers";
import { getUsers } from "../../api/users";
import { User } from "../../assets/ts/interfaces";
import { useNavigate } from "react-router-dom";

export function UsersTable() {
  const [data, setData] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [rowCount, setRowCount] = useState(0);
  const navigate = useNavigate();
  
  const columns = useMemo(() => columnsUsers(setData, navigate), []);

  /* const handleUpdateData = (id_user: string, value: string) => {
    setData((prevData) => {
      const updatedData = [...prevData];

      const id = updatedData.findIndex((item) => item["id"] === id_user);

      if (id !== -1) {
        updatedData[id] = {
          ...updatedData[id],
          ...value,
        };
      }

      return updatedData;
    });
  }; */

  const getUsersData = async () => {
    setIsLoading(true);
    try {
      const response = await getUsers();
      if (response?.data && response?.pagination?.total !== undefined) {
        setData(response.data);
        setRowCount(response.pagination.total);
      } else {
        console.warn("Réponse inattendue de l'API", response);
        setData([]);
        setRowCount(0);
      }
    } catch (error) {
      console.error("Erreur lors du chargement des utilisateurs :", error);
      setData([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    getUsersData();
  }, []);

  const table = useMaterialReactTable({
    columns,
    data,
    rowCount,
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
    <>
      <div className=" bg-white">
        <h2 className="mb-4 fw-semibold text-dark text-center">
          Gestion des Utilisateurs
        </h2>
        <MaterialReactTable table={table} />
      </div>
    </>
  );
}
