import { Sanction } from "../../../assets/ts/interfaces";

export function columnsSantion(navigate: (path: string) => void) {
  const columns = [
    {
      accessorKey: "id",
      header: "Id sanction",
      enableSorting: false,
      enableFiltering: false,
      enableColumnFilter: false,
      enableColumnActions: false,
    },
    {
      accessorKey: "type",
      header: "Type",
      enableSorting: false,
      enableFiltering: false,
      enableColumnFilter: false,
      enableColumnActions: false,
    },
    {
      accessorKey: "raison",
      header: "Raison",
      enableSorting: false,
      enableFiltering: false,
      enableColumnFilter: false,
      enableColumnActions: false,
    },
    {
      accessorKey: "date",
      header: "Date",
      enableSorting: false,
      enableFiltering: false,
      enableColumnFilter: false,
      enableColumnActions: false,
      Cell: ({ renderedCellValue }: { renderedCellValue: string }) => (
        <span>{new Date(renderedCellValue).toLocaleString()}</span>
      ),
    },
    {
      accessorKey: "dateFin",
      header: "Date de Fin",
      enableSorting: false,
      enableFiltering: false,
      enableColumnFilter: false,
      enableColumnActions: false,
      Cell: ({ renderedCellValue }: { renderedCellValue: string }) => (
        <span>{new Date(renderedCellValue).toLocaleString()}</span>
      ),
    },
    {
      accessorKey: "user.nom",
      header: "Utilisateur",
      enableSorting: false,
      enableFiltering: false,
      enableColumnFilter: false,
      enableColumnActions: false,
      Cell: ({ row }: { row: { original: Sanction } }) => (
        <a
          href="javascript:void(0)"
          className="text-info"
          onClick={async () => {
            navigate(`/user/${row.original.user?.id}`);
          }}
        >
          <strong>
            {row.original.user?.nom} {row.original.user?.prenom}
          </strong>
        </a>
      ),
    },
  ];
  return columns;
}
