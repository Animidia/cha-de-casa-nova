/** Fonte única das informações do evento. Mude aqui e o site inteiro acompanha. */
export const evento = {
  anfitrioes: ['Tayanne', 'Mikael'] as const,
  titulo: 'Chá de casa nova',
  /** Meia-noite de 15/01/2027 em São Luís (UTC−3). Se houver horário definido, troque aqui. */
  inicio: new Date('2027-01-15T00:00:00-03:00'),
  dataLonga: '15 de janeiro de 2027',
  diaSemana: 'Sexta-feira',
  local: 'Condomínio Ferrazzi',
  cidade: 'São Luís/MA',
  mapa: 'https://www.google.com/maps/search/?api=1&query=Condom%C3%ADnio%20Ferrazzi%2C%20S%C3%A3o%20Lu%C3%ADs%20-%20MA&query_place_id=ChIJ2xAPZgCR9gcRLTonVdRe9Vk',
  convite: 'Cada pessoa foi escolhida a dedo para fazer parte da construção do nosso cantinho. Será uma alegria celebrar esse momento com você!',
}

export function arquivoAgenda(): string {
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Tayanne e Mikael//Cha de casa nova//PT', 'BEGIN:VEVENT',
    'UID:cha-de-casa-nova-20270115', 'DTSTAMP:20261228T000000Z', 'DTSTART;VALUE=DATE:20270115', 'DTEND;VALUE=DATE:20270116',
    'SUMMARY:Chá de casa nova de Tayanne & Mikael', `LOCATION:${evento.local}\\, ${evento.cidade}`,
    'END:VEVENT', 'END:VCALENDAR'].join('\r\n')
}
