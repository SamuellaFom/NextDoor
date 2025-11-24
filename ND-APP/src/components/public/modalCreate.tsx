import { createPortal } from "react-dom";
import ModalCreateEvent from "./events/createEvent";
import ModalCreateService from "./services/createService";
import ModalCreateTroc from "./trocs/createTroc";
import "../../assets/styles/event/modalEvent.css";


export function ModalCreate() {
  return createPortal(
    <div
      className="modal fade right_modal"
      id="createModal"
      tabIndex={-1}
      aria-hidden="true"
    >
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content shadow-sm">
          <div className="modal-header">
            <div className="d-flex w-100 justify-content-between align-items-center flex-wrap">
              <ul className="nav nav-tabs custom-tabs">
                <li className="nav-item">
                  <a
                    className="nav-link active"
                    data-bs-toggle="tab"
                    href="#evenement"
                    role="tab"
                  >
                    📅 Événement
                  </a>
                </li>
                <li className="nav-item">
                  <a
                    className="nav-link"
                    data-bs-toggle="tab"
                    href="#service"
                    role="tab"
                  >
                    🛠 Service
                  </a>
                </li>
                <li className="nav-item">
                  <a
                    className="nav-link"
                    data-bs-toggle="tab"
                    href="#troc"
                    role="tab"
                  >
                    🎁 Troc
                  </a>
                </li>
              </ul>

              <button
                type="button"
                className="btn-close ms-auto"
                data-bs-dismiss="modal"
                aria-label="Fermer"
              ></button>
            </div>
          </div>

          <div className="modal-body modal-box">
            <div className="tab-content">
              <div
                className="tab-pane fade show active"
                id="evenement"
                role="tabpanel"
              >
                <ModalCreateEvent />
              </div>
              <div className="tab-pane fade" id="service" role="tabpanel">
                <ModalCreateService /> 
              </div>
              <div className="tab-pane fade" id="troc" role="tabpanel">
                <ModalCreateTroc />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
