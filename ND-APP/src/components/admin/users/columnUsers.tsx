import { updateRole } from "../../../api/users";
import { User } from "../../../assets/ts/interfaces";

export function columnsUsers(
  setData: (updater: (prevData: User[]) => User[]) => void,
  navigate: (path: string) => void
) {
  const columns = [
    {
      accessorKey: "role.type",
      header: "Rôle",
      enableSorting: false,
      enableFiltering: false,
      enableColumnFilter: false,
      enableColumnActions: false,
      Cell: ({
        renderedCellValue,
        row,
      }: {
        renderedCellValue: string;
        row: { index: number; original: { id: string; role: { type: string } } };
      }) => {
        const isAdmin = renderedCellValue === "admin";
        const newRole = isAdmin ? "utilisateur" : "admin";

        const handleRoleToggle = async () => {
          const confirmed = window.confirm(
            "Êtes-vous sûr de vouloir changer le rôle de cet utilisateur ?"
          );
          if (!confirmed) return;

          if (row?.index !== undefined && row?.original?.id) {
            try {
              setData((prevData) => {
                const updated = [...prevData];
                const user = updated[row.index];

                updated[row.index] = {
                  ...user,
                  role: {
                    ...user.role,
                    type: newRole,
                  },
                };

                return updated;
              });

              await updateRole(row.original.id, newRole);
            } catch (error) {
              console.error("Erreur de mise à jour du rôle :", error);
              alert("Échec de la mise à jour du rôle.");
            }
          } else {
            alert("Utilisateur invalide.");
          }
        };

        return (
          <button
            onClick={handleRoleToggle}
            className={`btn btn-sm ${
              isAdmin ? "btn-outline-dark" : "btn-outline-info"
            }`}
          >
            {isAdmin ? "Admin" : "Utilisateur"}
          </button>
        );
      },
    },
    {
      accessorKey: "id",
      header: "Id user",
      enableSorting: false,
      enableFiltering: false,
      enableColumnFilter: false,
      enableColumnActions: false,
      Cell: ({
        renderedCellValue,
        row,
      }: {
        renderedCellValue: string;
        row: { original: { id: string } };
      }) => (
        <>
          <a
            href="javascript:void(0)"
            className="text-info"
            onClick={async () => {
              navigate(`/user/${row.original.id}`);
            }}
          >
            <strong>{renderedCellValue}</strong>
          </a>
        </>
      ),
    },
    {
      accessorKey: "nom",
      header: "Nom",
      enableSorting: false,
      enableFiltering: false,
      enableColumnFilter: false,
      enableColumnActions: false,
    },
    {
      accessorKey: "prenom",
      header: "Prenom",
      enableSorting: false,
      enableFiltering: false,
      enableColumnFilter: false,
      enableColumnActions: false,
    },
    {
      accessorKey: "email",
      header: "Email",
      enableSorting: false,
      enableFiltering: false,
      enableColumnFilter: false,
      enableColumnActions: false,
    },
    {
      accessorKey: "adresse",
      header: "Adresse",
      enableSorting: false,
      enableFiltering: false,
      enableColumnFilter: false,
      enableColumnActions: false,
    },
  ];
  return columns;
}
