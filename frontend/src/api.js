import axios from 'axios'

const client = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
})

export function formatApiError(err) {
  const data = err.response?.data
  if (data && typeof data.error === 'string') return data.error
  if (typeof data === 'string') return data
  return err.message || 'Request failed'
}

export async function getDashboard() {
  const { data } = await client.get('/dashboard')
  return data
}

export async function listCars() {
  const { data } = await client.get('/cars')
  return data
}

export async function getCar(id) {
  const { data } = await client.get(`/cars/${id}`)
  return data
}

export async function createCar(body) {
  const { data } = await client.post('/cars', body)
  return data
}

export async function updateCar(id, body) {
  const { data } = await client.put(`/cars/${id}`, body)
  return data
}

export async function deleteCar(id) {
  await client.delete(`/cars/${id}`)
}

export async function listMaintenance(carId) {
  const { data } = await client.get(`/cars/${carId}/maintenance`)
  return data
}

export async function addMaintenance(carId, body) {
  const { data } = await client.post(`/cars/${carId}/maintenance`, body)
  return data
}

export async function deleteMaintenance(carId, recordId) {
  await client.delete(`/cars/${carId}/maintenance/${recordId}`)
}

export async function listRepairs(carId) {
  const { data } = await client.get(`/cars/${carId}/repairs`)
  return data
}

export async function addRepair(carId, body) {
  const { data } = await client.post(`/cars/${carId}/repairs`, body)
  return data
}

export async function deleteRepair(carId, repairId) {
  await client.delete(`/cars/${carId}/repairs/${repairId}`)
}

export async function listObd(carId) {
  const { data } = await client.get(`/cars/${carId}/obd-codes`)
  return data
}

export async function addObd(carId, body) {
  const { data } = await client.post(`/cars/${carId}/obd-codes`, body)
  return data
}

export async function patchObd(carId, codeId, body) {
  const { data } = await client.patch(`/cars/${carId}/obd-codes/${codeId}`, body)
  return data
}

export async function deleteObd(carId, codeId) {
  await client.delete(`/cars/${carId}/obd-codes/${codeId}`)
}

export async function listFuel(carId) {
  const { data } = await client.get(`/cars/${carId}/fuel`)
  return data
}

export async function addFuel(carId, body) {
  const { data } = await client.post(`/cars/${carId}/fuel`, body)
  return data
}

export async function deleteFuel(carId, fuelId) {
  await client.delete(`/cars/${carId}/fuel/${fuelId}`)
}

export async function listReminders(carId, openOnly) {
  const { data } = await client.get(`/cars/${carId}/reminders`, { params: { openOnly } })
  return data
}

export async function addReminder(carId, body) {
  const { data } = await client.post(`/cars/${carId}/reminders`, body)
  return data
}

export async function setReminderComplete(carId, reminderId, value) {
  const { data } = await client.patch(`/cars/${carId}/reminders/${reminderId}/complete`, null, {
    params: { value },
  })
  return data
}

export async function deleteReminder(carId, reminderId) {
  await client.delete(`/cars/${carId}/reminders/${reminderId}`)
}
