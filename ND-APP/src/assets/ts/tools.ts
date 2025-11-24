import { Modal, Offcanvas } from "bootstrap";
import moment from 'moment'

moment.locale("fr");

export function getDaysSince(date: Date | string): string {
  const now = new Date();
  const postedDate = new Date(date);
  const diffTime = Math.abs(now.getTime() - postedDate.getTime());
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "Publié aujourd’hui";
  if (diffDays === 1) return "Publié hier";
  return `Publié il y a ${diffDays} jours`;
}

export function openOffcanvas(offcanvas: string) {
  const offcanvasElement = document.getElementById(offcanvas);
  if (!offcanvasElement) return;

  let offcanvasInstance = Offcanvas.getInstance(offcanvasElement);

  if (!offcanvasInstance) {
    offcanvasInstance = new Offcanvas(offcanvasElement);
  }

  offcanvasInstance.show();
}

export function openModal(modal: string) {
  const modalElement = document.getElementById(modal);
  if (!modalElement) return;
  let modalInstance = Modal.getInstance(modalElement);

  if (!modalInstance) {
    modalInstance = new Modal(modalElement);
  }

  modalInstance.show();
}

export function closeModal(modal: string) {
  const modalElement = document.getElementById(modal);
  if (!modalElement) return;
  const modalInstance = Modal.getInstance(modalElement);

  if (modalInstance) {
    modalInstance.hide();
  }
}
