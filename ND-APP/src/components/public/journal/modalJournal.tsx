import { createPortal } from "react-dom";
import CreateArticle from "./createArticle";
import "../../../assets/styles/event/modalEvent.css"

export function ModalCreateArticle() {
  return createPortal(
    <div
      className="modal fade right_modal"
      id="createArticleModal"
      tabIndex={-1}
      aria-hidden="true"
    >
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content shadow-sm">
          <div className="modal-header">
            <h5 className="modal-title">📝 Créer un article</h5>
            <button
              type="button"
              className="btn-close"
              data-bs-dismiss="modal"
              aria-label="Fermer"
            ></button>
          </div>
          <div className="modal-body modal-box">
            <CreateArticle />
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
