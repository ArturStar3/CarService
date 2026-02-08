import { useEffect, useMemo, useState } from 'react';
import {
  getAccidents,
  getExpenseCategories,
  getExpenses,
  getPayments,
  getRentals,
  getVehicles,
} from '../api/endpoints.js';
import '../App.css';

function formatMoney(value) {
  return `${Number(value || 0).toLocaleString('ru-KZ')} ₸`;
}

function Analytics() {
  const [vehicles, setVehicles] = useState([]);
  const [rentals, setRentals] = useState([]);
  const [payments, setPayments] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [expenseCategories, setExpenseCategories] = useState([]);
  const [accidents, setAccidents] = useState([]);
  const [selectedVehicleId, setSelectedVehicleId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [vehiclesData, rentalsData, paymentsData, expensesData, categoriesData, accidentsData] = await Promise.all([
        getVehicles(),
        getRentals(),
        getPayments(),
        getExpenses(),
        getExpenseCategories(),
        getAccidents(),
      ]);
      setVehicles(vehiclesData || []);
      setRentals(rentalsData || []);
      setPayments(paymentsData || []);
      setExpenses(expensesData || []);
      setExpenseCategories(categoriesData || []);
      setAccidents(accidentsData || []);
    } catch (err) {
      setError(err?.message || 'Не удалось загрузить аналитику.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const totalIncome = useMemo(() => {
    return payments.reduce((sum, payment) => sum + Number(payment.amount || 0), 0);
  }, [payments]);

  const totalExpenses = useMemo(() => {
    return expenses.reduce((sum, expense) => sum + Number(expense.amount || 0), 0);
  }, [expenses]);

  const profit = useMemo(() => totalIncome - totalExpenses, [totalIncome, totalExpenses]);

  const activeRentals = useMemo(() => {
    return rentals.filter((rental) => ['planned', 'active'].includes(rental.status));
  }, [rentals]);

  const utilization = useMemo(() => {
    if (!vehicles.length) return 0;
    return Math.round((activeRentals.length / vehicles.length) * 100);
  }, [activeRentals.length, vehicles.length]);

  const accidentCount = accidents.length;
  const expenseByCategory = useMemo(() => {
    const map = new Map();
    expenses.forEach((expense) => {
      const key = expense.category;
      map.set(key, (map.get(key) || 0) + Number(expense.amount || 0));
    });
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  }, [expenses]);

  const categoryMap = useMemo(() => {
    return Object.fromEntries(
      expenseCategories.map((category) => [category.id, category.name]),
    );
  }, [expenseCategories]);

  const expenseMax = useMemo(() => {
    return expenseByCategory.reduce((max, [, amount]) => Math.max(max, amount), 0);
  }, [expenseByCategory]);

  const incomeExpenseMax = Math.max(totalIncome, totalExpenses, 1);

  const rentalMap = useMemo(() => {
    return Object.fromEntries(rentals.map((rental) => [rental.id, rental]));
  }, [rentals]);

  const filteredRentals = useMemo(() => {
    if (!selectedVehicleId) return rentals;
    return rentals.filter((rental) => rental.vehicle === Number(selectedVehicleId));
  }, [rentals, selectedVehicleId]);

  const filteredPayments = useMemo(() => {
    if (!selectedVehicleId) return payments;
    return payments.filter((payment) => {
      const rental = rentalMap[payment.rental];
      return rental?.vehicle === Number(selectedVehicleId);
    });
  }, [payments, rentalMap, selectedVehicleId]);

  const filteredExpenses = useMemo(() => {
    if (!selectedVehicleId) return expenses;
    return expenses.filter((expense) => expense.vehicle === Number(selectedVehicleId));
  }, [expenses, selectedVehicleId]);

  const filteredAccidents = useMemo(() => {
    if (!selectedVehicleId) return accidents;
    return accidents.filter((accident) => accident.vehicle === Number(selectedVehicleId));
  }, [accidents, selectedVehicleId]);

  const filteredIncome = useMemo(() => {
    return filteredPayments.reduce((sum, payment) => sum + Number(payment.amount || 0), 0);
  }, [filteredPayments]);

  const filteredExpenseTotal = useMemo(() => {
    return filteredExpenses.reduce((sum, expense) => sum + Number(expense.amount || 0), 0);
  }, [filteredExpenses]);

  const filteredProfit = filteredIncome - filteredExpenseTotal;

  const kpiRevenuePerVehicle = useMemo(() => {
    if (!vehicles.length) return 0;
    return totalIncome / vehicles.length;
  }, [totalIncome, vehicles.length]);

  const kpiExpensePerVehicle = useMemo(() => {
    if (!vehicles.length) return 0;
    return totalExpenses / vehicles.length;
  }, [totalExpenses, vehicles.length]);

  const kpiMargin = useMemo(() => {
    if (!totalIncome) return 0;
    return Math.round((profit / totalIncome) * 100);
  }, [profit, totalIncome]);

  const topExpenses = useMemo(() => {
    return [...expenses]
      .sort((a, b) => Number(b.amount || 0) - Number(a.amount || 0))
      .slice(0, 5);
  }, [expenses]);

  const monthlySeries = useMemo(() => {
    const months = [];
    const now = new Date();
    for (let i = 5; i >= 0; i -= 1) {
      months.push(new Date(now.getFullYear(), now.getMonth() - i, 1));
    }

    const sumByMonth = (items, dateField) => {
      const map = new Map();
      months.forEach((month) => {
        map.set(month.toISOString().slice(0, 7), 0);
      });
      items.forEach((item) => {
        const dateValue = item[dateField];
        if (!dateValue) return;
        const key = new Date(dateValue).toISOString().slice(0, 7);
        if (!map.has(key)) return;
        map.set(key, map.get(key) + Number(item.amount || 0));
      });
      return months.map((month) => {
        const key = month.toISOString().slice(0, 7);
        return {
          key,
          label: month.toLocaleString('ru-KZ', { month: 'short' }),
          value: map.get(key) || 0,
        };
      });
    };

    return {
      income: sumByMonth(payments, 'paid_at'),
      expense: sumByMonth(expenses, 'incurred_on'),
    };
  }, [payments, expenses]);

  const monthMax = Math.max(
    ...monthlySeries.income.map((item) => item.value),
    ...monthlySeries.expense.map((item) => item.value),
    1,
  );

  return (
    <div className="app analytics">
      <header className="hero">
        <div>
          <p className="eyebrow">CarRent Аналитика</p>
          <h1>Финансовая картина и ключевые показатели.</h1>
          <p className="subtitle">
            Доходы, расходы, аварии и загрузка парка — все в одном месте.
          </p>
        </div>
        <div className="hero-actions">
          <button className="primary" onClick={loadData} disabled={loading}>
            {loading ? 'Обновление...' : 'Обновить аналитику'}
          </button>
          <p className="hint">Данные из /api</p>
        </div>
      </header>

      {error && <p className="error global">{error}</p>}

      <section className="grid">
        <article className="panel">
          <h2>Прибыль</h2>
          <p className="metric">{formatMoney(profit)}</p>
          <p className="item-sub">Доход: {formatMoney(totalIncome)}</p>
          <p className="item-sub">Расход: {formatMoney(totalExpenses)}</p>
        </article>
        <article className="panel">
          <h2>Загрузка парка</h2>
          <p className="metric">{utilization}%</p>
          <p className="item-sub">
            Активных/запланированных: {activeRentals.length}
          </p>
          <p className="item-sub">Авто в парке: {vehicles.length}</p>
        </article>
        <article className="panel">
          <h2>Происшествия</h2>
          <p className="metric">{accidentCount}</p>
          <p className="item-sub">Всего зарегистрировано</p>
        </article>
      </section>

      <section className="grid">
        <article className="panel">
          <h2>KPI</h2>
          <p className="item-sub">Средняя выручка на авто: {formatMoney(kpiRevenuePerVehicle)}</p>
          <p className="item-sub">Средний расход на авто: {formatMoney(kpiExpensePerVehicle)}</p>
          <p className="item-sub">Маржинальность: {kpiMargin}%</p>
        </article>
        <article className="panel">
          <div className="panel-header">
            <h2>Топ-5 затрат</h2>
          </div>
          {topExpenses.length === 0 && !loading && (
            <p className="empty">Затрат пока нет.</p>
          )}
          <ul className="list">
            {topExpenses.map((expense) => (
              <li key={expense.id} className="list-item">
                <div>
                  <p className="item-title">{categoryMap[expense.category] || `Категория #${expense.category}`}</p>
                  <p className="item-sub">{formatMoney(expense.amount)}</p>
                </div>
                <span className="mono">{expense.incurred_on?.slice(0, 10)}</span>
              </li>
            ))}
          </ul>
        </article>
        <article className="panel">
          <div className="panel-header">
            <h2>Динамика по месяцам</h2>
          </div>
          <div className="chart-grid">
            {monthlySeries.income.map((item, index) => (
              <div key={`month-${item.key}`} className="chart-column">
                <div className="chart-stack">
                  <div
                    className="chart-block positive"
                    style={{ height: `${(item.value / monthMax) * 100}%` }}
                    title={`Доход: ${formatMoney(item.value)}`}
                  />
                  <div
                    className="chart-block negative"
                    style={{ height: `${(monthlySeries.expense[index].value / monthMax) * 100}%` }}
                    title={`Расход: ${formatMoney(monthlySeries.expense[index].value)}`}
                  />
                </div>
                <span className="chart-label">{item.label}</span>
              </div>
            ))}
          </div>
        </article>
      </section>

      <section className="grid">
        <article className="panel">
          <div className="panel-header">
            <h2>Доходы vs расходы</h2>
          </div>
          <div className="chart">
            <div className="chart-row">
              <span className="chart-label">Доход</span>
              <div className="chart-bar">
                <div
                  className="chart-fill positive"
                  style={{ width: `${(totalIncome / incomeExpenseMax) * 100}%` }}
                />
              </div>
              <span className="chart-value">{formatMoney(totalIncome)}</span>
            </div>
            <div className="chart-row">
              <span className="chart-label">Расход</span>
              <div className="chart-bar">
                <div
                  className="chart-fill negative"
                  style={{ width: `${(totalExpenses / incomeExpenseMax) * 100}%` }}
                />
              </div>
              <span className="chart-value">{formatMoney(totalExpenses)}</span>
            </div>
          </div>
        </article>
        <article className="panel">
          <div className="panel-header">
            <h2>Аварии и риски</h2>
          </div>
          {accidents.length === 0 && !loading && (
            <p className="empty">Происшествий не зарегистрировано.</p>
          )}
          <ul className="list">
            {accidents.slice(0, 5).map((accident) => (
              <li key={accident.id} className="list-item">
                <div>
                  <p className="item-title">Авто #{accident.vehicle}</p>
                  <p className="item-sub">{accident.location || 'Без адреса'}</p>
                </div>
                <span className="mono">{accident.happened_at?.slice(0, 10)}</span>
              </li>
            ))}
          </ul>
        </article>
      </section>

      <section className="grid">
        <article className="panel">
          <div className="panel-header">
            <h2>Затраты по категориям</h2>
          </div>
          {expenseByCategory.length === 0 && !loading && (
            <p className="empty">Нет данных по затратам.</p>
          )}
          <ul className="list">
            {expenseByCategory.map(([category, amount]) => (
              <li key={category} className="list-item">
                <div>
                  <p className="item-title">
                    {categoryMap[category] || `Категория #${category}`}
                  </p>
                  <p className="item-sub">{formatMoney(amount)}</p>
                </div>
                <div className="mini-bar">
                  <div
                    className="mini-fill"
                    style={{ width: `${expenseMax ? (amount / expenseMax) * 100 : 0}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </article>
        <article className="panel">
          <div className="panel-header">
            <h2>Платежи</h2>
          </div>
          {payments.length === 0 && !loading && (
            <p className="empty">Платежей пока нет.</p>
          )}
          <ul className="list">
            {payments.slice(0, 5).map((payment) => (
              <li key={payment.id} className="list-item">
                <div>
                  <p className="item-title">{payment.payment_type}</p>
                  <p className="item-sub">{formatMoney(payment.amount)}</p>
                </div>
                <span className="mono">{payment.paid_at?.slice(0, 10)}</span>
              </li>
            ))}
          </ul>
        </article>
      </section>

      <section className="grid">
        <article className="panel">
          <div className="panel-header">
            <h2>Разрез по автомобилю</h2>
          </div>
          <div className="form compact">
            <label>
              Выберите авто
              <select
                name="vehicle"
                value={selectedVehicleId}
                onChange={(event) => setSelectedVehicleId(event.target.value)}
              >
                <option value="">Все автомобили</option>
                {vehicles.map((vehicle) => (
                  <option key={vehicle.id} value={vehicle.id}>
                    {vehicle.license_plate}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="kpi-grid">
            <div className="kpi-card">
              <p className="item-sub">Доход</p>
              <p className="metric">{formatMoney(filteredIncome)}</p>
            </div>
            <div className="kpi-card">
              <p className="item-sub">Расход</p>
              <p className="metric">{formatMoney(filteredExpenseTotal)}</p>
            </div>
            <div className="kpi-card">
              <p className="item-sub">Прибыль</p>
              <p className="metric">{formatMoney(filteredProfit)}</p>
            </div>
            <div className="kpi-card">
              <p className="item-sub">Происшествия</p>
              <p className="metric">{filteredAccidents.length}</p>
            </div>
          </div>
        </article>
        <article className="panel">
          <div className="panel-header">
            <h2>Аренды по авто</h2>
          </div>
          {filteredRentals.length === 0 && !loading && (
            <p className="empty">По выбранному авто нет аренд.</p>
          )}
          <ul className="list">
            {filteredRentals.slice(0, 5).map((rental) => (
              <li key={rental.id} className="list-item">
                <div>
                  <p className="item-title">Аренда #{rental.id}</p>
                  <p className="item-sub">
                    {rental.start_datetime?.slice(0, 10)} → {rental.end_datetime?.slice(0, 10)}
                  </p>
                </div>
                <span className={`status ${rental.status}`}>{rental.status}</span>
              </li>
            ))}
          </ul>
        </article>
        <article className="panel">
          <div className="panel-header">
            <h2>Затраты и происшествия</h2>
          </div>
          <ul className="list">
            {filteredExpenses.slice(0, 4).map((expense) => (
              <li key={`expense-${expense.id}`} className="list-item">
                <div>
                  <p className="item-title">{categoryMap[expense.category] || `Категория #${expense.category}`}</p>
                  <p className="item-sub">{formatMoney(expense.amount)}</p>
                </div>
                <span className="mono">{expense.incurred_on?.slice(0, 10)}</span>
              </li>
            ))}
            {filteredAccidents.slice(0, 3).map((accident) => (
              <li key={`accident-${accident.id}`} className="list-item">
                <div>
                  <p className="item-title">ДТП</p>
                  <p className="item-sub">{accident.location || 'Без адреса'}</p>
                </div>
                <span className="mono">{accident.happened_at?.slice(0, 10)}</span>
              </li>
            ))}
          </ul>
        </article>
      </section>
    </div>
  );
}

export default Analytics;
