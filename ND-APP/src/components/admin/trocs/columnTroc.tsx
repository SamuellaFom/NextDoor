import { Troc } from "../../../assets/ts/interfaces";

export function columnsTroc(
  navigate: (path: string) => void
) {
  const columns = [
     {
      accessorKey: "id",
      header: "Id troc",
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
              navigate(`/trocs?trocId=${row.original.id}`);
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
      accessorKey: "objets_offerts",
      header: "Objets Offerts",
      enableSorting: false,
      enableFiltering: false,
      enableColumnFilter: false,
      enableColumnActions: false,
      Cell: ({ row }: { row: { original: { objets_offerts?: { nom?: string } } } }) => {
        const objets = row.original?.objets_offerts;

        if (!Array.isArray(objets)) {
          return <div>Aucun objet</div>;
        }

        return (
          <ul className="card-troc-tags">
            {objets.map((obj, i) => {
              const nom = obj?.nom;
              return (
                <li key={i} className="card-troc-tag">
                  {typeof nom === "string" ? nom : "Objet invalide"}
                </li>
              );
            })}
          </ul>
        );
      },
    },
    {
      accessorKey: "proposeur.nom",
      header: "Crée par",
      enableSorting: false,
      enableFiltering: false,
      enableColumnFilter: false,
      enableColumnActions: false,
       Cell: ({ row }: { row: { original: Troc } }) => (
        <span>
          {row.original.proposeur?.nom} {row.original.proposeur?.prenom}
        </span>
      ),
    },
  ];
  return columns;
}
