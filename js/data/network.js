/* Red de Papel Misionero. */

// Archivos de la carpeta redes/ de la terminal
export const network = {
  // `cat redes/papel-misionero.txt`
  design: {
    title: 'Red para Papel Misionero',
    topology: String.raw`
ISP A     ISP B
   \       /
   R1-EDGE        NAT, dos salidas
      |
   Firewall       ACL
      |
 R1-INTERVLAN     ruteo de 7 VLAN, DHCP
      |
 SW-CORE-MDF      raíz de Rapid-PVST
      |== Administración
      |== Producción
      |== Guardias
      |== Básculas
      |-- Acopio
      |-- Control de Calidad
      |-- Empaque
      '-- Recepción y Camiones

 ==  con enlace de respaldo`,
    vlans: [
      ['10', '10.10.10.0/24', 'Administración'],
      ['11', '10.10.11.0/24', 'Datos generales'],
      ['20', '10.10.20.0/24', 'Producción'],
      ['30', '10.10.30.0/24', 'CCTV'],
      ['40', '10.10.40.0/24', 'VoIP'],
      ['50', '10.10.50.0/24', 'Wi-Fi'],
      ['99', '10.10.99.0/24', 'Gestión']
    ]
  },
  // Recorrido 3D (comando `red`). Todo sale del repositorio del proyecto.
  site: {
    title: 'Red para Papel Misionero',
    intro: 'Red para una planta de 20 hectáreas con 8 edificios. Elegí un edificio para ver sus datos o cortarle el enlace.',
    note: 'Diseño académico verificado en simulador, no una instalación real.',
    url: 'https://github.com/lucioamarilla/red-papel-misionero',
    // ports: PC, teléfonos IP, cámaras, puntos Wi-Fi, impresoras
    buildings: [
      { id: 'administracion', name: 'Administración',     code: 'ADM',   vlan: 10, vlans: '10, 30, 40, 50, 99',     switches: { 'SW-ADM-A': '10.10.99.21', 'SW-ADM-B': '10.10.99.22' },   link: 'NF-00', meters: 0,   backup: 'NF-03', ports: [18, 20, 4, 3, 3] },
      { id: 'produccion',     name: 'Producción',         code: 'PROD',  vlan: 20, vlans: '11, 20, 30, 40, 50, 99', switches: { 'SW-PROD-A': '10.10.99.24', 'SW-PROD-B': '10.10.99.25' }, link: 'D-01',  meters: 245, backup: 'NF-04', ports: [6, 5, 10, 4, 1] },
      { id: 'acopio',         name: 'Acopio',             code: 'ACPIO', vlan: 11, vlans: '11, 30, 40, 50, 99',     switches: { 'SW-ACPIO': '10.10.99.23' },                              link: 'D-02',  meters: 242, backup: '',      ports: [3, 3, 6, 2, 1] },
      { id: 'calidad',        name: 'Control de Calidad', code: 'CALID', vlan: 11, vlans: '11, 30, 40, 50, 99',     switches: { 'SW-CALID': '10.10.99.26' },                              link: 'D-03',  meters: 111, backup: '',      ports: [6, 3, 2, 1, 1] },
      { id: 'empaque',        name: 'Empaque',            code: 'EMPAQ', vlan: 11, vlans: '11, 30, 40, 50, 99',     switches: { 'SW-EMPAQ': '10.10.99.27' },                              link: 'D-04',  meters: 117, backup: '',      ports: [3, 3, 4, 2, 1] },
      { id: 'guardias',       name: 'Guardias',           code: 'GUARD', vlan: 11, vlans: '11, 30, 40, 50, 99',     switches: { 'SW-GUARD': '10.10.99.28' },                              link: 'D-05',  meters: 236, backup: 'D-06',  ports: [2, 2, 2, 1, 0] },
      { id: 'recepcion',      name: 'Recepción',          code: 'RECEP', vlan: 11, vlans: '11, 30, 40, 50, 99',     switches: { 'SW-RECEP': '10.10.99.29' },                              link: 'D-07',  meters: 176, backup: '',      ports: [2, 2, 3, 1, 1] },
      { id: 'basculas',       name: 'Básculas',           code: 'BASCU', vlan: 11, vlans: '11, 30, 40, 50, 99',     switches: { 'SW-BASCU': '10.10.99.30' },                              link: 'D-08',  meters: 165, backup: 'D-09',  ports: [1, 1, 2, 0, 0] }
    ],
    rack: {
      name: 'Centro de cómputo',
      devices: [
        ['R1-EDGE', 'router de borde, con NAT y dos salidas a Internet.'],
        ['ASA5505', 'firewall con ACL.'],
        ['R1-INTERVLAN', 'rutea las 7 VLAN y reparte direcciones por DHCP (10.10.99.1).'],
        ['SW-CORE-MDF', 'switch central y raíz de Rapid-PVST (10.10.99.2).']
      ]
    },
    portNames: ['PC', 'Teléfonos IP', 'Cámaras', 'Puntos Wi-Fi', 'Impresoras'],
    carriers: { A: { name: 'ISP-A', ip: '192.168.101.10' }, B: { name: 'ISP-B', ip: '192.168.102.10' } }
  },
  notes: {
    'topologias.txt': [
      'Ocho topologías LAN en Cisco Packet Tracer, con subnetting IPv4, DHCP, NAT y VLAN.',
      'Todas llegaron a conectividad completa entre segmentos en las evaluaciones.'
    ],
    'diagnostico.txt': [
      'Reviso por capas: hardware, sistema operativo, red y aplicación.',
      'Herramientas: ping, ipconfig, tracert, Wireshark y Nmap.',
      'Dejo anotado cómo se arregló cada cosa.'
    ]
  }
};
