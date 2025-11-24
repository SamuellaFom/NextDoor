import { useState } from "react";
import { updateTransactionService } from "../../../api/services";
import { updateTransactionTroc } from "../../../api/trocs";
import { Message } from "../../../assets/ts/interfaces";

interface TransactionCardProps {
  transaction: Message;
  currentUser: string;
}

export const TransactionCard = ({ transaction, currentUser }: TransactionCardProps) => {
  const isTroc = !!transaction.transactionTroc;
  const initialStatus = isTroc
    ? transaction.transactionTroc?.status
    : transaction.transactionService?.status;

  const [status, setStatus] = useState(initialStatus);

  const sender = transaction.envoyerPar?.prenom;
  const receiver = transaction.recuPar?.prenom;
  const content = transaction.content;

  const createdAt = transaction?.createdAt
    ? new Date(transaction.createdAt).toLocaleDateString()
    : "Date inconnue";

  const troc = transaction.transactionTroc?.troc;
  const service = transaction.transactionService?.service;
  const compensation = transaction.transactionService;

  const isReceiver = transaction.recuPar.id === currentUser;

  const handleChangeTransactionStatus = async (newStatus: string) => {
    try {
      if (isTroc && transaction.transactionTroc) {
        const objRequest = {
          status: newStatus,
          trocId: transaction.transactionTroc.troc.id
        };
        await updateTransactionTroc(transaction.transactionTroc.id, objRequest);
        setStatus(newStatus);
      } else if (transaction.transactionService) {
        const objRequest = {
          status: newStatus,
          serviceId: transaction.transactionService.service.id
        };
        await updateTransactionService(transaction.transactionService.id, objRequest);
        setStatus(newStatus);
      } else {
        console.error("transactionService is undefined");
      }
    } catch (error) {
      console.error("Erreur lors du changement du status:", error);
    }
  };

  return (
    <div className="border rounded-lg p-4 bg-white shadow" style={{ width: 400 }}>
      <p className="font-semibold text-gray-800 mb-2">
        {isReceiver ? `${sender} vous propose :` : `${sender} a proposé à ${receiver} :`}
      </p>

      {isTroc && troc && (
        <div className="bg-yellow-50 border rounded p-3 mb-3">
          <h5 className="text-lg font-semibold text-yellow-800 mb-1">{troc.titre}</h5>
          <p className="text-sm text-gray-700 mb-1">{troc.description}</p>
          <p className="text-sm text-gray-600">
            🎁 Objets offerts :{" "}
            {troc.objets_offerts.map((obj, i) => (
              <span key={i}>
                {obj.nom} ({obj.etat ?? "Inconnu"})
                {i < troc.objets_offerts.length - 1 ? ", " : ""}
              </span>
            ))}
          </p>
          <p className="text-sm text-gray-600">
            🎯 Objets recherchés :{" "}
            {troc.objets_recherches?.map((obj, i) => (
              <span key={i}>
                {obj.nom} ({obj.etat ?? "Inconnu"})
                {i < troc.objets_recherches.length - 1 ? ", " : ""}
              </span>
            ))}
          </p>
        </div>
      )}

      {!isTroc && service && (
        <div className="bg-blue-50 border rounded p-3 mb-3">
          <h5 className="text-lg font-semibold text-blue-700 mb-1">{service.titre}</h5>
          <p className="text-sm text-gray-700 mb-1">{service.description}</p>
          <p className="text-sm text-gray-500">📍 {service.lieu}</p>
          <p className="text-sm text-gray-500">
            📅 Du{" "}
            {service.date_debut
              ? new Date(service.date_debut).toLocaleDateString()
              : "Date inconnue"}{" "}
            au{" "}
            {service.date_fin
              ? new Date(service.date_fin).toLocaleDateString()
              : "Date inconnue"}
          </p>

          <p className="text-sm text-gray-600 mt-2">
            {compensation?.compensationType === "MONETAIRE" && (
              <>💰 {compensation.montant} €</>
            )}
            {compensation?.compensationType === "SERVICE" && (
              <>
                🔄 En échange de :{" "}
                {compensation.serviceEnEchange || "un autre service"}
              </>
            )}
          </p>
        </div>
      )}

      <p className="italic text-sm text-gray-600 mb-2">"{content}"</p>

      {isReceiver && status === "propose" && (
        <div className="d-flex gap-2 mt-3">
          <button
            type="button"
            className="btn btn-sm btn-outline-success"
            onClick={() => handleChangeTransactionStatus("accepte")}
          >
            Accepter
          </button>
          <button
            type="button"
            className="btn btn-sm btn-outline-danger"
            onClick={() => handleChangeTransactionStatus("refuse")}
          >
            Refuser
          </button>
        </div>
      )}

      {status === "accepte" && (
        <div className="alert alert-success mt-3 p-2 text-center">Offre acceptée</div>
      )}
      {status === "refuse" && (
        <div className="alert alert-danger mt-3 p-2 text-center">Offre refusée</div>
      )}

      <div className="text-xs text-gray-400 text-right mt-2">{createdAt}</div>
    </div>
  );
};