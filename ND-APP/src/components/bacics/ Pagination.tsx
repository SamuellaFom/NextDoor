import React from "react";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  pageSizeOptions?: number[];
}

const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  pageSize,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [5, 10, 20, 50, 100],
}) => {
  if (totalPages <= 1 && pageSizeOptions.length <= 1) return null;

  return (
    <div className="d-flex flex-column flex-md-row align-items-center justify-content-between mt-4 gap-3">
      <nav aria-label="Pagination">
        <ul className="pagination mb-0">
          <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
            <button
              className="page-link"
              onClick={() => onPageChange(currentPage - 1)}
              aria-label="Page précédente"
            >
              &laquo;
            </button>
          </li>

          {[...Array(totalPages)].map((_, i) => {
            const pageNum = i + 1;
            return (
              <li
                key={pageNum}
                className={`page-item ${
                  currentPage === pageNum ? "active" : ""
                }`}
              >
                <button
                  className="page-link"
                  onClick={() => onPageChange(pageNum)}
                >
                  {pageNum}
                </button>
              </li>
            );
          })}

          <li
            className={`page-item ${
              currentPage === totalPages ? "disabled" : ""
            }`}
          >
            <button
              className="page-link"
              onClick={() => onPageChange(currentPage + 1)}
              aria-label="Page suivante"
            >
              &raquo;
            </button>
          </li>
        </ul>
      </nav>

      {pageSizeOptions.length > 1 && (
        <div className="d-flex align-items-center gap-2">
          <label htmlFor="pageSizeSelect" className="mb-0 fw-semibold">
          </label>
          <select
            id="pageSizeSelect"
            className="form-select form-select"
            style={{
              width: "8rem",
              backgroundColor: "#f8f9fa",
            }}
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
          >
            {pageSizeOptions.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </div>
      )}
    </div>
  );
};

export default Pagination;
