import { Event } from "../../../assets/ts/interfaces";

export function columnsEvent(
  navigate: (path: string) => void
) {
  const columns = [
    {
      accessorKey: "id",
      header: "Id evenement",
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
              navigate(`/evenements?evenementId=${row.original.id}`);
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
      accessorKey: "lieu",
      header: "Lieu",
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
      accessorKey: "category.nom",
      header: "Categorie",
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
      accessorKey: "max_participants",
      header: "Max participants",
      enableSorting: false,
      enableFiltering: false,
      enableColumnFilter: false,
      enableColumnActions: false,
    },
    {
      accessorKey: "organisateur.nom",
      header: "Crée par",
      enableSorting: false,
      enableFiltering: false,
      enableColumnFilter: false,
      enableColumnActions: false,
      Cell: ({ row }: { row: { original: Event } }) => (
        <span>
          {row.original.organisateur?.nom} {row.original.organisateur?.prenom}
        </span>
      ),
    },
  ];
  return columns;
}
