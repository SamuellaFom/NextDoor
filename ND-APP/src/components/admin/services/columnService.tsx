import { Service } from "../../../assets/ts/interfaces";

export function columnsService(
  navigate: (path: string) => void
) {
  const columns = [
    {
      accessorKey: "id",
      header: "Id service",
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
              navigate(`/services?serviceId=${row.original.id}`);
            }}
          >
            <strong>{renderedCellValue}</strong>
          </a>
        </>
      ),
    },
    {
      accessorKey: "titre",
      header: "Titre",
      enableSorting: false,
      enableFiltering: false,
      enableColumnFilter: false,
      enableColumnActions: false,
    },
    {
      accessorKey: "createdAt",
      header: "Crée le",
      enableSorting: false,
      enableFiltering: false,
      enableColumnFilter: false,
      enableColumnActions: false,
      Cell: ({ renderedCellValue }: { renderedCellValue: string }) => (
        <span>{new Date(renderedCellValue).toLocaleString()}</span>
      ),
    },
     {
      accessorKey: "compensationType",
      header: "Type de compensation",
      enableSorting: false,
      enableFiltering: false,
      enableColumnFilter: false,
      enableColumnActions: false,
    },
    {
      accessorKey: "status",
      header: "Status",
      enableSorting: false,
      enableFiltering: false,
      enableColumnFilter: false,
      enableColumnActions: false,
    },
    {
      accessorKey: "quartier.nom",
      header: "Quartier",
      enableSorting: false,
      enableFiltering: false,
      enableColumnFilter: false,
      enableColumnActions: false,
    },
    {
      accessorKey: "prestataire.nom",
      header: "Crée par",
      enableSorting: false,
      enableFiltering: false,
      enableColumnFilter: false,
      enableColumnActions: false,
      Cell: ({ row }: { row: { original: Service } }) => (
        <span>
          {row.original.prestataire?.nom} {row.original.prestataire?.prenom}
        </span>
      ),
    },
  ];
  return columns;
}
