import { createCrudService } from './createCrudService';

// Reserve page: await reservationService.create({
//   name, email, phone, date, time, guests, notes, status: 'Pending'
// })
export const reservationService = createCrudService({
  storageKey: 'habesha_reservations',
  endpoint: '/reservations',
  prefix: 'RES'
});

export default reservationService;
