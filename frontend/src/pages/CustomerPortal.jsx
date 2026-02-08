import { useEffect, useMemo, useState } from 'react';
import {
  createClient,
  createReservation,
  getCarModels,
  getRentals,
  getReservations,
  getVehiclePhotos,
  getVehicles,
} from '../api/endpoints.js';
import '../App.css';

const emptyReservation = {
  vehicle: '',
  start_datetime: '',
  end_datetime: '',
  full_name: '',
  phone: '',
  email: '',
  notes: '',
};

function CustomerPortal() {
  const [vehicles, setVehicles] = useState([]);
  const [carModels, setCarModels] = useState([]);
  const [rentals, setRentals] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [vehiclePhotos, setVehiclePhotos] = useState([]);
  const [reservation, setReservation] = useState(emptyReservation);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [vehiclesData, modelsData, rentalsData, reservationsData, photosData] = await Promise.all([
        getVehicles(),
        getCarModels(),
        getRentals(),
        getReservations(),
        getVehiclePhotos(),
      ]);
      setVehicles(vehiclesData || []);
      setCarModels(modelsData || []);
      setRentals(rentalsData || []);
      setReservations(reservationsData || []);
      setVehiclePhotos(photosData || []);
    } catch (err) {
      setError(err?.message || 'Не удалось загрузить список машин.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const carModelMap = useMemo(() => {
    return Object.fromEntries(
      carModels.map((model) => [model.id, model.name]),
    );
  }, [carModels]);


  const photoMap = useMemo(() => {
    return vehiclePhotos.reduce((acc, photo) => {
      if (!acc[photo.vehicle]) {
        acc[photo.vehicle] = [];
      }
      acc[photo.vehicle].push(photo);
      return acc;
    }, {});
  }, [vehiclePhotos]);

  const getPrimaryPhoto = (photos = []) => {
    return (
      photos.find(
        (photo) =>
          (photo.caption || '').toLowerCase().includes('byd') ||
          (photo.file || '').toLowerCase().includes('byd'),
      ) || photos[0]
    );
  };

  const filteredReservations = useMemo(() => {
    return reservations.filter((item) =>
      ['requested', 'confirmed'].includes(item.status),
    );
  }, [reservations]);

  const filteredRentals = useMemo(() => {
    return rentals.filter((item) => ['planned', 'active'].includes(item.status));
  }, [rentals]);

  const availableVehicles = useMemo(() => {
    const start = reservation.start_datetime
      ? new Date(reservation.start_datetime)
      : null;
    const end = reservation.end_datetime
      ? new Date(reservation.end_datetime)
      : null;
    const hasRange = start && end && start < end;

    const overlaps = (aStart, aEnd, bStart, bEnd) => {
      if (!aStart || !aEnd || !bStart || !bEnd) return false;
      return aStart < bEnd && aEnd > bStart;
    };

    return vehicles.filter((vehicle) => {
      if (vehicle.status !== 'available') return false;
      if (!hasRange) return true;

      const startDate = start;
      const endDate = end;

      const rentalBusy = filteredRentals.some((rental) => {
        if (rental.vehicle !== vehicle.id) return false;
        return overlaps(
          startDate,
          endDate,
          new Date(rental.start_datetime),
          new Date(rental.end_datetime),
        );
      });
      if (rentalBusy) return false;

      const reservationBusy = filteredReservations.some((item) => {
        if (item.vehicle !== vehicle.id) return false;
        return overlaps(
          startDate,
          endDate,
          new Date(item.start_datetime),
          new Date(item.end_datetime),
        );
      });

      return !reservationBusy;
    });
  }, [vehicles, filteredRentals, filteredReservations, reservation.start_datetime, reservation.end_datetime]);

  const selectedVehicle = useMemo(() => {
    return availableVehicles.find(
      (vehicle) => vehicle.id === Number(reservation.vehicle),
    );
  }, [availableVehicles, reservation.vehicle]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setReservation((prev) => ({ ...prev, [name]: value }));
  };

  const submitReservation = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    if (reservation.start_datetime && reservation.end_datetime) {
      const start = new Date(reservation.start_datetime);
      const end = new Date(reservation.end_datetime);
      if (start >= end) {
        setError('Дата окончания должна быть позже даты начала.');
        return;
      }
    }
    try {
      const client = await createClient({
        full_name: reservation.full_name,
        phone: reservation.phone,
        email: reservation.email,
      });
      await createReservation({
        vehicle: Number(reservation.vehicle),
        client: client.id,
        start_datetime: reservation.start_datetime,
        end_datetime: reservation.end_datetime,
        expected_price: 0,
        status: 'requested',
        notes: reservation.notes,
      });
      setMessage('Бронь создана! Мы скоро с вами свяжемся.');
      setReservation(emptyReservation);
      await loadData();
    } catch (err) {
      setError(err?.message || 'Не удалось создать бронь.');
    }
  };

  return (
    <div className="app portal">
      <header className="hero">
        <div>
          <p className="eyebrow">CarRent Клиентский портал</p>
          <h1>Выберите свободный автомобиль и забронируйте онлайн.</h1>
          <p className="subtitle">
            Мы подтвердим бронь и поможем подобрать оптимальные условия аренды.
          </p>
        </div>
        <div className="hero-actions">
          <button className="primary" onClick={loadData} disabled={loading}>
            {loading ? 'Обновление...' : 'Показать свободные авто'}
          </button>
          <p className="hint">Свободно: {availableVehicles.length}</p>
        </div>
      </header>

      {error && <p className="error global">{error}</p>}
      {message && <p className="success">{message}</p>}

      <section className="grid">
        <article className="panel">
          <div className="panel-header">
            <h2>Свободные автомобили</h2>
            <span className="chip">{availableVehicles.length}</span>
          </div>
          {reservation.start_datetime && reservation.end_datetime && (
            <p className="filter-note">
              Подбор по датам: {reservation.start_datetime} → {reservation.end_datetime}
            </p>
          )}
          {availableVehicles.length === 0 && !loading && (
            <p className="empty">Пока нет свободных машин. Загляните позже.</p>
          )}
          <ul className="list">
            {availableVehicles.map((vehicle) => (
              <li key={vehicle.id} className="list-item">
                <div className="list-media">
                  {getPrimaryPhoto(photoMap[vehicle.id]) ? (
                    <img
                      className="thumb"
                      src={getPrimaryPhoto(photoMap[vehicle.id]).file}
                      alt={getPrimaryPhoto(photoMap[vehicle.id]).caption || 'Фото авто'}
                    />
                  ) : (
                    <div className="thumb placeholder">Фото</div>
                  )}
                </div>
                <div>
                  <p className="item-title">{vehicle.license_plate}</p>
                  <p className="item-sub">
                    {carModelMap[vehicle.model] || `Модель ${vehicle.model}`}
                  </p>
                  <p className="item-sub">
                    {Number(vehicle.daily_rate || 0).toLocaleString('ru-KZ')} ₸/сутки ·
                    Предоплата {Number(vehicle.prepayment_amount || 0).toLocaleString('ru-KZ')} ₸
                  </p>
                  <div className="gallery">
                    {[0, 1, 2].map((index) => {
                      const primary = getPrimaryPhoto(photoMap[vehicle.id]);
                      if (!primary) {
                        return (
                          <div key={`placeholder-${index}`} className="thumb small placeholder">
                            Фото
                          </div>
                        );
                      }
                      return (
                        <img
                          key={`${primary.id}-${index}`}
                          className="thumb small"
                          src={primary.file}
                          alt={primary.caption || 'Фото'}
                        />
                      );
                    })}
                  </div>
                </div>
                <span className={`status ${vehicle.status}`}>Доступен</span>
              </li>
            ))}
          </ul>
        </article>

        <article className="panel">
          <div className="panel-header">
            <h2>Забронировать авто</h2>
          </div>
          <form className="form" onSubmit={submitReservation}>
            <label>
              Автомобиль
              <select
                name="vehicle"
                value={reservation.vehicle}
                onChange={handleChange}
                required
              >
                <option value="">Выберите авто</option>
                {availableVehicles.map((vehicle) => (
                  <option key={vehicle.id} value={vehicle.id}>
                    {vehicle.license_plate}
                  </option>
                ))}
              </select>
            </label>
            {selectedVehicle && (
              <div className="price-note">
                Цена: {Number(selectedVehicle.daily_rate || 0).toLocaleString('ru-KZ')} ₸/сутки ·
                Предоплата {Number(selectedVehicle.prepayment_amount || 0).toLocaleString('ru-KZ')} ₸
              </div>
            )}
            <label>
              Начало аренды
              <input
                name="start_datetime"
                type="datetime-local"
                value={reservation.start_datetime}
                onChange={handleChange}
                required
              />
            </label>
            <label>
              Окончание аренды
              <input
                name="end_datetime"
                type="datetime-local"
                value={reservation.end_datetime}
                onChange={handleChange}
                required
              />
            </label>
            <label>
              ФИО
              <input
                name="full_name"
                value={reservation.full_name}
                onChange={handleChange}
                placeholder="Иван Петров"
                required
              />
            </label>
            <label>
              Телефон
              <input
                name="phone"
                value={reservation.phone}
                onChange={handleChange}
                placeholder="+7 999 000 00 00"
              />
            </label>
            <label>
              Email
              <input
                name="email"
                type="email"
                value={reservation.email}
                onChange={handleChange}
                placeholder="client@mail.com"
              />
            </label>
            <label>
              Комментарий
              <input
                name="notes"
                value={reservation.notes}
                onChange={handleChange}
                placeholder="Комментарий к брони (необязательно)"
              />
            </label>
            <div className="form-actions">
              <button className="primary" type="submit">
                Забронировать
              </button>
            </div>
          </form>
        </article>
      </section>
    </div>
  );
}

export default CustomerPortal;
