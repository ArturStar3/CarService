import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  createClient,
  createRental,
  createVehicle,
  deleteClient,
  deleteRental,
  deleteVehicle,
  getCarModels,
  getClients,
  getRentals,
  getVehiclePhotos,
  getVehicles,
  updateClient,
  updateRental,
  updateVehicle,
} from '../api/endpoints.js';
import '../App.css';

const emptyVehicleForm = {
  model: '',
  license_plate: '',
  vin: '',
  year: '',
  color: '',
  status: 'available',
  daily_rate: '',
  prepayment_amount: '',
};

const emptyClientForm = {
  full_name: '',
  phone: '',
  email: '',
  driver_license_number: '',
};

const emptyRentalForm = {
  vehicle: '',
  client: '',
  start_datetime: '',
  end_datetime: '',
  price_per_day: '',
  deposit: '',
  status: 'planned',
};

function toLocalInput(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (num) => String(num).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate(),
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function StaffDashboard() {
  const [vehicles, setVehicles] = useState([]);
  const [clients, setClients] = useState([]);
  const [rentals, setRentals] = useState([]);
  const [carModels, setCarModels] = useState([]);
  const [vehiclePhotos, setVehiclePhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [vehicleForm, setVehicleForm] = useState(emptyVehicleForm);
  const [clientForm, setClientForm] = useState(emptyClientForm);
  const [rentalForm, setRentalForm] = useState(emptyRentalForm);
  const [editingVehicleId, setEditingVehicleId] = useState(null);
  const [editingClientId, setEditingClientId] = useState(null);
  const [editingRentalId, setEditingRentalId] = useState(null);

  const handleChange = (setter) => (event) => {
    const { name, value } = event.target;
    setter((prev) => ({ ...prev, [name]: value }));
  };

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [vehiclesData, clientsData, rentalsData, modelsData, photosData] = await Promise.all([
        getVehicles(),
        getClients(),
        getRentals(),
        getCarModels(),
        getVehiclePhotos(),
      ]);
      setVehicles(vehiclesData || []);
      setClients(clientsData || []);
      setRentals(rentalsData || []);
      setCarModels(modelsData || []);
      setVehiclePhotos(photosData || []);
    } catch (err) {
      setError(err?.message || 'Не удалось загрузить данные.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const vehicleMap = useMemo(() => {
    return Object.fromEntries(
      vehicles.map((vehicle) => [vehicle.id, vehicle.license_plate]),
    );
  }, [vehicles]);

  const clientMap = useMemo(() => {
    return Object.fromEntries(
      clients.map((client) => [client.id, client.full_name]),
    );
  }, [clients]);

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

  const submitVehicle = async (event) => {
    event.preventDefault();
    const payload = {
      ...vehicleForm,
      model: vehicleForm.model ? Number(vehicleForm.model) : null,
      year: vehicleForm.year ? Number(vehicleForm.year) : null,
      daily_rate: vehicleForm.daily_rate ? Number(vehicleForm.daily_rate) : 0,
      prepayment_amount: vehicleForm.prepayment_amount ? Number(vehicleForm.prepayment_amount) : 0,
    };
    try {
      if (editingVehicleId) {
        await updateVehicle(editingVehicleId, payload);
      } else {
        await createVehicle(payload);
      }
      setVehicleForm(emptyVehicleForm);
      setEditingVehicleId(null);
      await loadData();
    } catch (err) {
      setError(err?.message || 'Не удалось сохранить автомобиль.');
    }
  };

  const submitClient = async (event) => {
    event.preventDefault();
    try {
      if (editingClientId) {
        await updateClient(editingClientId, clientForm);
      } else {
        await createClient(clientForm);
      }
      setClientForm(emptyClientForm);
      setEditingClientId(null);
      await loadData();
    } catch (err) {
      setError(err?.message || 'Не удалось сохранить клиента.');
    }
  };

  const submitRental = async (event) => {
    event.preventDefault();
    const payload = {
      ...rentalForm,
      vehicle: rentalForm.vehicle ? Number(rentalForm.vehicle) : null,
      client: rentalForm.client ? Number(rentalForm.client) : null,
      price_per_day: rentalForm.price_per_day ? Number(rentalForm.price_per_day) : 0,
      deposit: rentalForm.deposit ? Number(rentalForm.deposit) : 0,
    };
    try {
      if (editingRentalId) {
        await updateRental(editingRentalId, payload);
      } else {
        await createRental(payload);
      }
      setRentalForm(emptyRentalForm);
      setEditingRentalId(null);
      await loadData();
    } catch (err) {
      setError(err?.message || 'Не удалось сохранить аренду.');
    }
  };

  const onEditVehicle = (vehicle) => {
    setEditingVehicleId(vehicle.id);
    setVehicleForm({
      model: vehicle.model || '',
      license_plate: vehicle.license_plate || '',
      vin: vehicle.vin || '',
      year: vehicle.year || '',
      color: vehicle.color || '',
      status: vehicle.status || 'available',
      daily_rate: vehicle.daily_rate ?? '',
      prepayment_amount: vehicle.prepayment_amount ?? '',
    });
  };

  const onEditClient = (client) => {
    setEditingClientId(client.id);
    setClientForm({
      full_name: client.full_name || '',
      phone: client.phone || '',
      email: client.email || '',
      driver_license_number: client.driver_license_number || '',
    });
  };

  const onEditRental = (rental) => {
    setEditingRentalId(rental.id);
    setRentalForm({
      vehicle: rental.vehicle || '',
      client: rental.client || '',
      start_datetime: toLocalInput(rental.start_datetime),
      end_datetime: toLocalInput(rental.end_datetime),
      price_per_day: rental.price_per_day ?? '',
      deposit: rental.deposit ?? '',
      status: rental.status || 'planned',
    });
  };

  return (
    <div className="app">
      <header className="hero">
        <div>
          <p className="eyebrow">CarRent Центр управления</p>
          <h1>Автопарк, клиенты и аренды — в одном месте.</h1>
          <p className="subtitle">
            Панель для ежедневных операций. Создавайте, обновляйте и отслеживайте
            ключевые сущности прямо из интерфейса.
          </p>
        </div>
        <div className="hero-actions">
          <button className="primary" onClick={loadData} disabled={loading}>
            {loading ? 'Обновление...' : 'Обновить данные'}
          </button>
          <p className="hint">API: /api</p>
        </div>
      </header>

      {error && <p className="error global">{error}</p>}

      <section className="grid triple">
        <article className="panel">
          <div className="panel-header">
            <h2>Автомобили</h2>
            <span className="chip">{vehicles.length}</span>
          </div>
          <form className="form" onSubmit={submitVehicle}>
            <label>
              Модель
              <select
                name="model"
                value={vehicleForm.model}
                onChange={handleChange(setVehicleForm)}
                required
              >
                <option value="">Выберите модель</option>
                {carModels.map((model) => (
                  <option key={model.id} value={model.id}>
                    {model.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              ГРНЗ
              <input
                name="license_plate"
                value={vehicleForm.license_plate}
                onChange={handleChange(setVehicleForm)}
                placeholder="A123BC77"
                required
              />
            </label>
            <label>
              VIN
              <input
                name="vin"
                value={vehicleForm.vin}
                onChange={handleChange(setVehicleForm)}
                placeholder="WDB1234567890"
                required
              />
            </label>
            <label>
              Год
              <input
                name="year"
                type="number"
                value={vehicleForm.year}
                onChange={handleChange(setVehicleForm)}
                placeholder="2022"
                required
              />
            </label>
            <label>
              Цвет
              <input
                name="color"
                value={vehicleForm.color}
                onChange={handleChange(setVehicleForm)}
                placeholder="Silver"
              />
            </label>
            <label>
              Цена в сутки (₸)
              <input
                name="daily_rate"
                type="number"
                value={vehicleForm.daily_rate}
                onChange={handleChange(setVehicleForm)}
                placeholder="5500"
                required
              />
            </label>
            <label>
              Предоплата (₸)
              <input
                name="prepayment_amount"
                type="number"
                value={vehicleForm.prepayment_amount}
                onChange={handleChange(setVehicleForm)}
                placeholder="15000"
              />
            </label>
            <label>
              Статус
              <select
                name="status"
                value={vehicleForm.status}
                onChange={handleChange(setVehicleForm)}
              >
                <option value="available">Доступен</option>
                <option value="rented">В аренде</option>
                <option value="service">На обслуживании</option>
                <option value="inactive">Не активен</option>
              </select>
            </label>
            <div className="form-actions">
              <button className="primary" type="submit">
                {editingVehicleId ? 'Обновить' : 'Добавить'}
              </button>
              {editingVehicleId && (
                <button
                  className="ghost"
                  type="button"
                  onClick={() => {
                    setEditingVehicleId(null);
                    setVehicleForm(emptyVehicleForm);
                  }}
                >
                  Отмена
                </button>
              )}
            </div>
          </form>
          <ul className="list">
            {vehicles.map((vehicle) => (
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
                    Модель: {carModelMap[vehicle.model] || vehicle.model}
                  </p>
                  <p className="item-sub">
                    {Number(vehicle.daily_rate || 0).toLocaleString('ru-KZ')} ₸/сутки ·
                    Предоплата {Number(vehicle.prepayment_amount || 0).toLocaleString('ru-KZ')} ₸
                  </p>
                </div>
                <div className="actions">
                  <span className={`status ${vehicle.status}`}>{vehicle.status}</span>
                  <button className="ghost" onClick={() => onEditVehicle(vehicle)}>
                    Изменить
                  </button>
                  <button
                    className="danger"
                    onClick={async () => {
                      await deleteVehicle(vehicle.id);
                      await loadData();
                    }}
                  >
                    Удалить
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </article>

        <article className="panel">
          <div className="panel-header">
            <h2>Клиенты</h2>
            <span className="chip">{clients.length}</span>
          </div>
          <form className="form" onSubmit={submitClient}>
            <label>
              ФИО
              <input
                name="full_name"
                value={clientForm.full_name}
                onChange={handleChange(setClientForm)}
                placeholder="Иван Петров"
                required
              />
            </label>
            <label>
              Телефон
              <input
                name="phone"
                value={clientForm.phone}
                onChange={handleChange(setClientForm)}
                placeholder="+7 999 000 00 00"
              />
            </label>
            <label>
              Email
              <input
                name="email"
                type="email"
                value={clientForm.email}
                onChange={handleChange(setClientForm)}
                placeholder="client@mail.com"
              />
            </label>
            <label>
              Вод. удостоверение
              <input
                name="driver_license_number"
                value={clientForm.driver_license_number}
                onChange={handleChange(setClientForm)}
                placeholder="99 88 777777"
              />
            </label>
            <div className="form-actions">
              <button className="primary" type="submit">
                {editingClientId ? 'Обновить' : 'Добавить'}
              </button>
              {editingClientId && (
                <button
                  className="ghost"
                  type="button"
                  onClick={() => {
                    setEditingClientId(null);
                    setClientForm(emptyClientForm);
                  }}
                >
                  Отмена
                </button>
              )}
            </div>
          </form>
          <ul className="list">
            {clients.map((client) => (
              <li key={client.id} className="list-item">
                <div>
                  <p className="item-title">{client.full_name}</p>
                  <p className="item-sub">{client.phone || 'Телефон не указан'}</p>
                </div>
                <div className="actions">
                  <span className="mono">{client.email || 'Email не указан'}</span>
                  <button className="ghost" onClick={() => onEditClient(client)}>
                    Изменить
                  </button>
                  <button
                    className="danger"
                    onClick={async () => {
                      await deleteClient(client.id);
                      await loadData();
                    }}
                  >
                    Удалить
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </article>

        <article className="panel">
          <div className="panel-header">
            <h2>Аренды</h2>
            <span className="chip">{rentals.length}</span>
          </div>
          <form className="form" onSubmit={submitRental}>
            <label>
              Автомобиль
              <select
                name="vehicle"
                value={rentalForm.vehicle}
                onChange={handleChange(setRentalForm)}
                required
              >
                <option value="">Выберите авто</option>
                {vehicles.map((vehicle) => (
                  <option key={vehicle.id} value={vehicle.id}>
                    {vehicle.license_plate}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Клиент
              <select
                name="client"
                value={rentalForm.client}
                onChange={handleChange(setRentalForm)}
                required
              >
                <option value="">Выберите клиента</option>
                {clients.map((client) => (
                  <option key={client.id} value={client.id}>
                    {client.full_name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Начало
              <input
                name="start_datetime"
                type="datetime-local"
                value={rentalForm.start_datetime}
                onChange={handleChange(setRentalForm)}
                required
              />
            </label>
            <label>
              Окончание
              <input
                name="end_datetime"
                type="datetime-local"
                value={rentalForm.end_datetime}
                onChange={handleChange(setRentalForm)}
                required
              />
            </label>
            <label>
              Цена в сутки
              <input
                name="price_per_day"
                type="number"
                value={rentalForm.price_per_day}
                onChange={handleChange(setRentalForm)}
                placeholder="2500"
              />
            </label>
            <label>
              Депозит
              <input
                name="deposit"
                type="number"
                value={rentalForm.deposit}
                onChange={handleChange(setRentalForm)}
                placeholder="5000"
              />
            </label>
            <label>
              Статус
              <select
                name="status"
                value={rentalForm.status}
                onChange={handleChange(setRentalForm)}
              >
                <option value="planned">Запланирована</option>
                <option value="active">Активна</option>
                <option value="closed">Закрыта</option>
                <option value="canceled">Отменена</option>
              </select>
            </label>
            <div className="form-actions">
              <button className="primary" type="submit">
                {editingRentalId ? 'Обновить' : 'Добавить'}
              </button>
              {editingRentalId && (
                <button
                  className="ghost"
                  type="button"
                  onClick={() => {
                    setEditingRentalId(null);
                    setRentalForm(emptyRentalForm);
                  }}
                >
                  Отмена
                </button>
              )}
            </div>
          </form>
          <ul className="list">
            {rentals.map((rental) => (
              <li key={rental.id} className="list-item">
                <div>
                  <p className="item-title">
                    {clientMap[rental.client] || `Клиент ${rental.client}`} →{' '}
                    {vehicleMap[rental.vehicle] || `Авто ${rental.vehicle}`}
                  </p>
                  <p className="item-sub">
                    {rental.start_datetime} → {rental.end_datetime}
                  </p>
                </div>
                <div className="actions">
                  <span className={`status ${rental.status}`}>{rental.status}</span>
                  <button className="ghost" onClick={() => onEditRental(rental)}>
                    Изменить
                  </button>
                  <button
                    className="danger"
                    onClick={async () => {
                      await deleteRental(rental.id);
                      await loadData();
                    }}
                  >
                    Удалить
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </article>
      </section>
    </div>
  );
}

export default StaffDashboard;
