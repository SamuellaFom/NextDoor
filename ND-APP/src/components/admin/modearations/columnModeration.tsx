export function columnsModeration(navigate: (path: string) => void) {
  const columns = [
    {
      accessorKey: "id",
      header: "Id",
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
      accessorKey: "createdAt",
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
      accessorKey: "signalerPar.nom",
      header: "signaler Par",
      enableSorting: false,
      enableFiltering: false,
      enableColumnFilter: false,
      enableColumnActions: false,
      Cell: ({
        row,
      }: {
        row: { original: { signalerPar?: { nom?: string; prenom?: string } } };
      }) => (
        <span>
          {row.original.signalerPar?.nom || row.original.signalerPar?.prenom
            ? `${row.original.signalerPar?.nom || ""} ${
                row.original.signalerPar?.prenom || ""
              }`.trim()
            : "Moderation automatique"}
        </span>
      ),
    },
    {
      accessorKey: "userSignale.nom",
      header: "userSignale Par",
      enableSorting: false,
      enableFiltering: false,
      enableColumnFilter: false,
      enableColumnActions: false,
      Cell: ({
        row,
      }: {
        row: {
          original: {
            userSignale: { id: string; nom: string; prenom: string };
          };
        };
      }) => (
        <a
          href="javascript:void(0)"
          className="text-info"
          onClick={async () => {
            navigate(`/user/${row.original.userSignale.id}`);
          }}
        >
          <strong>
            {row.original.userSignale.nom} {row.original.userSignale.prenom}
          </strong>
        </a>
      ),
    },
  ];
  return columns;
}
