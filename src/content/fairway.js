import { channelPorts } from './channelGeography.js';

export const FAIRWAY = {
  service: { number: 36, callsign: 'Ласточка' },
  reserve: { callsign: 'Резервный' },
  ports: channelPorts.map(({quay})=>quay),
  rules: 'Регулярные рейсы идут по ведомости. Разовый борт подаёт заявку до вылета.',
};

export function listedForPassage(callsign, filed = false) {
  return callsign === FAIRWAY.service.callsign || filed;
}

const TRIP = 90;
const INSPECTION = 18;
const TURNAROUND = 22;
const CYCLE = 2 * TRIP + INSPECTION;

export function coasterVisit(index) {
  const port = index % 2;
  const inspection = port ? INSPECTION : 0;
  const start = Math.floor(index / 2) * CYCLE + port * TRIP;
  return { index, port, start, inspection, departure: start + inspection + TURNAROUND, next: start + inspection + TRIP };
}

export function coasterVisitAt(time) {
  const cycle = Math.floor(time / CYCLE);
  return coasterVisit(cycle * 2 + Number(time - cycle * CYCLE >= TRIP));
}

export const PORT_RADIO = {
  hold: {
    text: 'Сухогруз, оставайтесь у стенки. Груз опечатан до сверки накладной.',
    clip: 'port-hold',
  },
  release: {
    text: 'Накладная сверена. Пломбы сняты, крану работать.',
    clip: 'port-release',
  },
};
