import { useState, useEffect } from "react";
import { CardEvent } from "../../components/public/events/cardEvent";
import { Event, Troc, Service } from "../../assets/ts/interfaces";
import { CardService } from "../../components/public/services/cardService";
import { CardTroc } from "../../components/public/trocs/cardTroc";
import { getEvents } from "../../api/events";
import { getServices } from "../../api/services";
import { getTrocs } from "../../api/trocs";
import { ModalEvent } from "../../components/public/events/modalEvent";
import { ModalService } from "../../components/public/services/modalService";
import { ModalTroc } from "../../components/public/trocs/modalTroc";
import { ModalCreate } from "../../components/public/modalCreate";
import { openModal } from "../../assets/ts/tools";
import FloatingActionButton from "../../components/bacics/ActionButton";

export default function Home() {
  const [events, setEvents] = useState<Event[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [trocs, setTrocs] = useState<Troc[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [event, setEvent] = useState<Event | null>(null);
  const [service, setService] = useState<Service | null>(null);
  const [troc, setTroc] = useState<Troc | null>(null);
  const prefix = import.meta.env.VITE_APP_PREFIXE;

  const getEvent = async () => {
    try {
      const query = await getEvents({
        createdAt: new Date().toISOString(),
      });
      setEvents(query.data);
    } catch (error) {
      setEvents([]);
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const getService = async () => {
    try {
      const query = await getServices({
        createdAt: new Date().toISOString(),
      });
      setServices(query.data);
    } catch (error) {
      setServices([]);
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const getTroc = async () => {
    try {
      const query = await getTrocs({
        startDate: new Date().toISOString(),
      });

      setTrocs(query.data);
    } catch (error) {
      setTrocs([]);
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    getEvent();
    getService();
    getTroc();
  }, []);

  return (
    <>
      <div className="container py-5">
        <h2 className="mb-5 text-center fw-bold">
          Bienvenue sur votre espace communautaire
        </h2>

        {isLoading ? (
          <p className="text-center text-muted">Chargement en cours...</p>
        ) : (
          <>
            <section className="mb-5">
              <h4 className="mb-4 fw-semibold">📅 Événements à venir</h4>
              <div
                className="d-grid gap-4"
                style={{
                  gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
                }}
              >
                {events.length > 0 ? (
                  events.map((event) => (
                    <CardEvent
                      key={event.id}
                      event={event}
                      onSelectEvent={() => setEvent(event)}
                    />
                  ))
                ) : (
                  <p className="text-center text-muted">
                    Aucun événement à venir.
                  </p>
                )}
              </div>
            </section>

            <section className="mb-5">
              <h4 className="mb-4 fw-semibold">🛠 Services disponibles</h4>
              <div
                className="d-grid gap-4"
                style={{
                  gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
                }}
              >
                {services.length > 0 ? (
                  services.map((service) => (
                    <CardService
                      key={service.id}
                      service={service}
                      onSelectService={() => setService(service)}
                    />
                  ))
                ) : (
                  <p className="text-center text-muted">
                    Aucun service proposé actuellement.
                  </p>
                )}
              </div>
            </section>

            <section>
              <h4 className="mb-4 fw-semibold">🎁 Troc entre voisins</h4>
              <div
                className="d-grid gap-4"
                style={{
                  gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
                }}
              >
                {trocs.length > 0 ? (
                  trocs.map((troc) => (
                    <CardTroc
                      key={troc.id}
                      troc={troc}
                      onSelectTroc={() => setTroc(troc)}
                    />
                  ))
                ) : (
                  <p className="text-center text-muted">
                    Aucun troc disponible pour le moment.
                  </p>
                )}
              </div>
            </section>
          </>
        )}
      </div>
      <ModalEvent data_event={event} path={`${prefix}/`} />
      <ModalService data_service={service} path={`${prefix}/`} />
      <ModalTroc data_troc={troc} path={`${prefix}/`} />
      <ModalCreate />
      <FloatingActionButton
        onClick={() => {
          openModal("createModal");
        }}
      />
    </>
  );
}
