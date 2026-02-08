import { request } from './http.js';

export function getVehicles() {
  return request('/vehicles/');
}

export function getClients() {
  return request('/clients/');
}

export function getRentals() {
  return request('/rentals/');
}

export function getReservations() {
  return request('/reservations/');
}

export function getCarModels() {
  return request('/car-models/');
}

export function getVehiclePhotos() {
  return request('/vehicle-photos/');
}

export function getPayments() {
  return request('/payments/');
}

export function getExpenses() {
  return request('/expenses/');
}

export function getExpenseCategories() {
  return request('/expense-categories/');
}

export function getAccidents() {
  return request('/accidents/');
}

export function createVehicle(payload) {
  return request('/vehicles/', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateVehicle(id, payload) {
  return request(`/vehicles/${id}/`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function deleteVehicle(id) {
  return request(`/vehicles/${id}/`, {
    method: 'DELETE',
  });
}

export function createClient(payload) {
  return request('/clients/', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateClient(id, payload) {
  return request(`/clients/${id}/`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function deleteClient(id) {
  return request(`/clients/${id}/`, {
    method: 'DELETE',
  });
}

export function createRental(payload) {
  return request('/rentals/', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function createReservation(payload) {
  return request('/reservations/', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateRental(id, payload) {
  return request(`/rentals/${id}/`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function deleteRental(id) {
  return request(`/rentals/${id}/`, {
    method: 'DELETE',
  });
}
