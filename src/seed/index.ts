import path from 'path'
import fs from 'fs'
import type { Payload } from 'payload'

async function uploadSeedImage(
  payload: Payload,
  filename: string,
  alt: string,
): Promise<number | null> {
  const filePath = path.resolve(process.cwd(), 'seed-assets', filename)
  if (!fs.existsSync(filePath)) {
    return null
  }
  const existing = await payload.find({
    collection: 'media',
    where: { alt: { equals: alt } },
    limit: 1,
  })
  if (existing.docs.length > 0) {
    return Number(existing.docs[0].id)
  }
  const created = await payload.create({
    collection: 'media',
    filePath,
    data: { alt },
  })
  return Number(created.id)
}

export async function runSeedIfEmpty(payload: Payload): Promise<void> {
  // 1. Asegurar usuario administrador demo para pruebas del prototipo
  const existingUsers = await payload.find({
    collection: 'users',
    limit: 1,
  })
  if (existingUsers.totalDocs === 0) {
    const demoEmail = process.env.DEMO_ADMIN_EMAIL?.trim() || 'admin@autospotgt.com'
    const demoPassword = process.env.DEMO_ADMIN_PASSWORD?.trim() || 'AutoSpot2026!'
    await payload.create({
      collection: 'users',
      data: {
        name: 'Administrador Auto Spot',
        email: demoEmail,
        password: demoPassword,
        role: 'admin',
        phone: '(+502) 2270-0029',
      },
    })
  }

  // Verificar si ya existen vehículos para mantener idempotencia
  const existingVehicles = await payload.find({
    collection: 'vehicles',
    limit: 1,
  })
  if (existingVehicles.totalDocs > 0) {
    return
  }

  payload.logger.info('Ejecutando seed inicial de Auto Spot GT...')

  // 2. Subir imágenes base desde seed-assets
  const heroImg = await uploadSeedImage(payload, 'hero-showroom.jpg', 'Showroom Auto Spot GT')
  const bmwImg = await uploadSeedImage(payload, 'bmw-x3-m50.jpg', 'BMW X3 M50 2027')
  const porscheImg = await uploadSeedImage(payload, 'porsche-911-gts.jpg', 'Porsche 911 Carrera GTS 2025')
  const pradoImg = await uploadSeedImage(payload, 'land-cruiser-prado.jpg', 'Toyota Land Cruiser Prado 2025')
  const monteroImg = await uploadSeedImage(payload, 'mitsubishi-montero.jpg', 'Mitsubishi Montero GLS 4x4 2017')

  // 3. Configurar Globals editables
  await payload.updateGlobal({
    slug: 'site-settings',
    data: {
      siteName: 'Auto Spot GT',
      brandSubtitle: '502',
      tagline: 'Más de 50 años ofreciendo vehículos certificados y servicios de alta calidad.',
      announcementText: '¡Inspección y avalúo gratis al vender tu vehículo con nosotros!',
      announcementLink: '/vender-vehiculo',
      accentColor: '#FFCC00',
      usdToGtqRate: 7.75,
      defaultDisplayCurrency: 'original',
      defaultInterestRate: 11.5,
      defaultDownPaymentPercent: 20,
      phoneMain: '(+502) 2270-0029',
      phoneParts: '(+502) 5528-5850',
      whatsappNumber: '50237690020',
      email: 'info@autospotgt.com',
      address: '15 av. 5-51 zona 13, Ciudad de Guatemala',
      hoursWeekdays: 'Lunes a Viernes: 8:00am - 6:00pm',
      hoursSaturday: 'Sábados: 8:00am - 4:00pm',
      facebookUrl: 'https://www.facebook.com/profile.php?id=100086472571463',
      instagramUrl: 'https://www.instagram.com/autospot.gt/',
      googleMapsQueryShowroom: '15 Avenida 5-51 Zona 13, Ciudad de Guatemala',
      googleMapsQueryWorkshop: 'Talleres Rodas, Ciudad de Guatemala',
    },
  })

  await payload.updateGlobal({
    slug: 'home-page',
    data: {
      heroYearsBadge: 'MÁS DE 50 AÑOS DE TRAYECTORIA',
      heroHeadline: 'Vehículos certificados con respaldo, financiamiento y garantía real.',
      heroSubheadline:
        'Explora nuestro inventario seleccionado en Zona 13. Compra segura, avalúo sin costo y precios transparentes en USD o Quetzales.',
      ...(heroImg ? { heroImage: heroImg } : {}),
      aboutTitle: 'Más de cinco décadas conectando a Guatemala con vehículos excepcionales',
      aboutText:
        'Auto Spot es una empresa familiar guatemalteca con más de 50 años de experiencia en la importación, certificación y comercialización de vehículos seleccionados. Cada unidad recibe inspección multipunto en Talleres Rodas, respaldo documental completo y opciones flexibles de financiamiento.',
      sellBannerTitle: '¿Quieres vender tu vehículo sin complicaciones?',
      sellBannerSubtitle: 'Vende seguro, fácil, rápido y al contado — con inspección y avalúo gratis.',
      valueProps: [
        {
          title: 'Vehículos Certificados',
          description: 'Inspección mecánica y estética multipunto bajo nuestro sello Auto Spot Certified.',
          icon: 'shield',
        },
        {
          title: 'Cobertura Garantizada',
          description: 'Respaldo real post-venta y garantía directa en unidades seleccionadas.',
          icon: 'award',
        },
        {
          title: 'Mejores Tasas del Mercado',
          description: 'Convenios preferenciales con los principales bancos del país.',
          icon: 'percent',
        },
        {
          title: 'SPOT Finance',
          description: 'Opciones ágiles de financiamiento propio y Visa en Cuotas.',
          icon: 'landmark',
        },
        {
          title: 'Gestiones y Traspasos',
          description: 'Nos encargamos de toda la papelería legal, SAT y traspaso seguro.',
          icon: 'file-check',
        },
        {
          title: 'Pago Ágil al Vender',
          description: 'Liquidez en menos de 24 horas al comprar tu vehículo o consignarlo con nosotros.',
          icon: 'zap',
        },
      ],
    },
  })

  await payload.updateGlobal({
    slug: 'services-content',
    data: {
      mission:
        'Brindar servicios de mecánica general, enderezado, pintura y estética automotriz con estándares de agencia, diagnósticos honestos y entregas puntuales.',
      vision:
        'Ser el centro integral de mantenimiento y detallado automotriz más confiable de Guatemala para vehículos de gama media, alta y blindados.',
      workshopAddress: '15 av. 5-51 zona 13, Ciudad de Guatemala',
      workshopPhone: '(+502) 2270-0029',
      workshopServices: [
        {
          title: 'Mecánica en General',
          description: 'Diagnóstico computarizado, frenos, suspensión, tren delantero y motor.',
        },
        {
          title: 'Enderezado y Pintura',
          description: 'Cabina de pintura profesional, igualación exacta de color y enderezado estructural.',
        },
        {
          title: 'Detailing Profesional',
          description: 'Corrección de pintura, recubrimiento cerámico y limpieza profunda de tapicería.',
        },
        {
          title: 'Paint Protection Film (PPF)',
          description: 'Película protectora transparente contra impactos de grava, rayones y rayos UV.',
        },
        {
          title: 'Reparación de Aros',
          description: 'Rectificación, balanceo y restauración estética de aros de aleación.',
        },
        {
          title: 'Servicio de Mantenimiento',
          description: 'Mantenimiento preventivo por kilometraje con aceites y filtros certificados.',
        },
      ],
      partsHeadline: 'Repuestos originales, OEM e importación directa desde EE. UU. y Europa',
      partsDescription:
        'A través de InParts cotizamos y suministramos repuestos locales e importados para marcas europeas, americanas y asiáticas, incluyendo alternativas certificadas 3A.',
      partsPhone: '(+502) 5528-5850',
      partsEmail: 'info@autospotgt.com',
      partsHighlights: [
        { title: 'Stock Local e Importación Express', description: 'Pedidos aéreos y marítimos semanales desde EE. UU. y Europa.' },
        { title: 'Calidad Original, OEM y 3A', description: 'Opciones ajustadas a tu presupuesto sin sacrificar seguridad.' },
        { title: 'Asesoría por Número de VIN', description: 'Verificación exacta de compatibilidad antes de ordenar.' },
      ],
      servicesList: [
        {
          badge: 'SPOT Certify',
          title: 'Inspección y Certificación Vehicular',
          description:
            'Evaluación técnica de más de 100 puntos mecánicos, electrónicos y estructurales antes de comprar o asegurar un vehículo.',
          ctaLabel: 'Solicitar Inspección',
          ctaHref: '/contacto',
        },
        {
          badge: 'Compra Directa / Consignación',
          title: 'Te Compramos tu Vehículo',
          description:
            'Avalúo gratuito en Zona 13, oferta transparente y pago seguro en menos de 24 horas o venta en consignación con máxima exposición.',
          ctaLabel: 'Cotizar mi Vehículo',
          ctaHref: '/vender-vehiculo',
        },
        {
          badge: 'Logística Internacional',
          title: 'Importación y Exportación',
          description:
            'Búsqueda, verificación, compra, embarque y nacionalización de vehículos específicos desde Estados Unidos y Europa bajo pedido.',
          ctaLabel: 'Cotizar Importación',
          ctaHref: '/contacto',
        },
      ],
    },
  })

  // 4. Crear Marcas normalizadas
  const brandNames = [
    { name: 'BMW', slug: 'bmw', sortOrder: 1 },
    { name: 'Porsche', slug: 'porsche', sortOrder: 2 },
    { name: 'Toyota', slug: 'toyota', sortOrder: 3 },
    { name: 'Mercedes-Benz', slug: 'mercedes-benz', sortOrder: 4 },
    { name: 'Audi', slug: 'audi', sortOrder: 5 },
    { name: 'Ford', slug: 'ford', sortOrder: 6 },
    { name: 'Mitsubishi', slug: 'mitsubishi', sortOrder: 7 },
    { name: 'Land Rover', slug: 'land-rover', sortOrder: 8 },
    { name: 'Honda', slug: 'honda', sortOrder: 9 },
    { name: 'Mazda', slug: 'mazda', sortOrder: 10 },
  ]
  const brandMap: Record<string, number | string> = {}
  for (const b of brandNames) {
    const doc = await payload.create({
      collection: 'brands',
      data: { ...b, featuredInCarousel: true },
    })
    brandMap[b.slug] = doc.id
  }

  // 5. Crear Categorías normalizadas
  const catNames = [
    { name: 'SUV', slug: 'suv', sortOrder: 1 },
    { name: 'Camioneta', slug: 'camioneta', sortOrder: 2 },
    { name: 'Deportivo', slug: 'deportivo', sortOrder: 3 },
    { name: 'Coupé', slug: 'coupe', sortOrder: 4 },
    { name: 'Pick Up', slug: 'pick-up', sortOrder: 5 },
    { name: 'Sedán', slug: 'sedan', sortOrder: 6 },
    { name: 'Hatchback', slug: 'hatchback', sortOrder: 7 },
    { name: 'Jeep', slug: 'jeep', sortOrder: 8 },
    { name: 'Clásico', slug: 'clasico', sortOrder: 9 },
    { name: 'Moto', slug: 'moto', sortOrder: 10 },
  ]
  const catMap: Record<string, number | string> = {}
  for (const c of catNames) {
    const doc = await payload.create({
      collection: 'vehicle-categories',
      data: c,
    })
    catMap[c.slug] = doc.id
  }

  // 6. Entidades Financieras (4 completas, corrigiendo los huecos del sitio actual)
  await payload.create({
    collection: 'financing-partners',
    data: {
      name: 'Banco G&T Continental',
      slug: 'banco-gyt-continental',
      subtitle: 'CrediPlanGTC',
      defaultAnnualRate: 10.9,
      maxTermYears: 7,
      sortOrder: 1,
      active: true,
      individualRequirements: [
        { item: 'DPI vigente y NIT actualizado.' },
        { item: 'Últimos 3 estados de cuenta bancarios.' },
        { item: 'Constancia de ingresos o certificación contable reciente.' },
        { item: 'Recibo de agua, luz o teléfono reciente.' },
      ],
      businessRequirements: [
        { item: 'Patente de comercio y sociedad.' },
        { item: 'Nombramiento vigente del representante legal y DPI.' },
        { item: 'Estados financieros de los últimos 2 períodos fiscales.' },
      ],
      additionalRequirements: [{ item: 'Seguro todo riesgo endosado durante la vigencia del crédito.' }],
      benefits: [
        { item: 'Pre-aprobación ágil en 24 a 48 horas.' },
        { item: 'Financiamiento de hasta el 80% del valor del vehículo.' },
      ],
    },
  })

  await payload.create({
    collection: 'financing-partners',
    data: {
      name: 'Banco Industrial',
      slug: 'banco-industrial',
      subtitle: 'Bi-Auto',
      defaultAnnualRate: 11.25,
      maxTermYears: 7,
      sortOrder: 2,
      active: true,
      individualRequirements: [
        { item: 'DPI vigente (ambos lados).' },
        { item: '3 últimos estados de cuenta monetarios o de ahorro.' },
        { item: 'Carta laboral con salario y antigüedad mínima de 1 año.' },
      ],
      businessRequirements: [
        { item: 'Escritura constitutiva, RTU actualizado y patentes.' },
        { item: 'Estados de cuenta empresariales de los últimos 3 meses.' },
      ],
      additionalRequirements: [{ item: 'Avalúo realizado directamente en Auto Spot GT.' }],
      benefits: [
        { item: 'Tasas competitivas en Quetzales y Dólares.' },
        { item: 'Opción de abonos a capital sin penalización.' },
      ],
    },
  })

  await payload.create({
    collection: 'financing-partners',
    data: {
      name: 'BAM — Credi-Auto',
      slug: 'bam-credi-auto',
      subtitle: 'Credi-Auto BAM',
      defaultAnnualRate: 11.5,
      maxTermYears: 6,
      sortOrder: 3,
      active: true,
      individualRequirements: [
        { item: 'Formulario de solicitud firmado y DPI vigente.' },
        { item: 'Comprobantes de ingresos de los últimos 3 meses.' },
        { item: 'Recibo de servicios básico.' },
      ],
      businessRequirements: [
        { item: 'RTU, patentes de comercio y representación legal vigente.' },
        { item: 'Declaraciones de IVA / ISR recientes.' },
      ],
      additionalRequirements: [{ item: 'Aplican vehículos de agencia e importados recientes.' }],
      benefits: [
        { item: 'Atención preferencial para clientes de Auto Spot GT.' },
        { item: 'Plazos flexibles de 12 a 72 meses.' },
      ],
    },
  })

  await payload.create({
    collection: 'financing-partners',
    data: {
      name: 'Financiamiento Auto Spot',
      slug: 'spot-finance',
      subtitle: 'SPOT Finance & Visa en Cuotas',
      badgeText: '3, 6, 10 y 12 Visa en Cuotas',
      defaultAnnualRate: 12.5,
      maxTermYears: 4,
      sortOrder: 4,
      active: true,
      individualRequirements: [
        { item: 'DPI vigente y licencia de conducir.' },
        { item: 'Enganche mínimo desde el 30% según unidad.' },
        { item: 'Tarjeta de crédito Visa o respaldo comprobable para cuotas.' },
      ],
      businessRequirements: [{ item: 'Representación legal vigente y RTU actualizado.' }],
      additionalRequirements: [{ item: 'Opción de recibir tu vehículo actual como parte del enganche.' }],
      benefits: [
        { item: 'Resolución inmediata sin trámites bancarios extensos.' },
        { item: 'Disponible en 3, 6, 10 y 12 Visa en Cuotas para enganche o compra total.' },
      ],
    },
  })

  // 7. Aseguradoras Aliadas (6)
  const insurers = [
    { name: 'Seguros BAM', description: 'Cobertura amplia todo riesgo con asistencia vial 24/7.' },
    { name: 'Seguros G&T', description: 'Protección integral para vehículos particulares, ejecutivos y blindados.' },
    { name: 'Seguros El Roble', description: 'Planes flexibles con red de talleres autorizados en toda Guatemala.' },
    { name: 'Aseguradora General', description: 'Pólizas personalizadas para sedanes, SUV y vehículos de lujo.' },
    { name: 'Aseguradora La Ceiba', description: 'Coberturas competitivas con respuesta rápida en siniestros.' },
    { name: 'Aseguradora Guatemalteca', description: 'Respaldo sólido para flotillas y vehículos de uso diario.' },
  ]
  for (let i = 0; i < insurers.length; i++) {
    await payload.create({
      collection: 'insurance-partners',
      data: { ...insurers[i], sortOrder: i + 1, active: true },
    })
  }

  // 8. Vehículos Showcase (8 unidades normalizadas sin campos vacíos ni errores)
  const fallbackImg = bmwImg || heroImg
  const vehiclesData = [
    {
      title: 'BMW X3 M50 xDrive',
      slug: 'bmw-x3-m50-2027',
      status: 'nuevo_ingreso' as const,
      featured: true,
      spotCertified: true,
      brand: brandMap['bmw'],
      category: catMap['suv'],
      priceAmount: 89990,
      currency: 'USD' as const,
      priceNote: 'Incluye gestión de traspaso',
      acceptsTradeIn: true,
      financingAvailable: true,
      year: 2027,
      mileageKm: 252,
      transmission: 'automatica' as const,
      fuelType: 'gasolina' as const,
      drivetrain: 'awd' as const,
      engine: '3.0L TwinPower Turbo 6 Cilindros',
      horsepower: '393 HP',
      exteriorColor: 'Gris Grafito Metálico',
      interiorColor: 'Cuero Negro M Sport',
      origin: 'agencia' as const,
      wheels: 'R20 M Performance',
      isArmored: false,
      stockCode: 'AS-2601',
      primaryImage: bmwImg || fallbackImg,
      gallery: porscheImg ? [{ image: bmwImg || fallbackImg, caption: 'Vista frontal tres cuartos' }] : [],
      description:
        'Nueva generación BMW X3 M50 xDrive prácticamente sin recorrido. Paquete M Sport completo, techo panorámico, sonido Harman Kardon y asistencia avanzada de conducción.',
      highlights: [
        { label: 'Paquete M Sport completo' },
        { label: 'Techo panorámico de cristal' },
        { label: 'Sistema de audio Harman Kardon' },
        { label: 'Cámara 360° y sensores de parqueo' },
      ],
    },
    {
      title: 'Porsche 911 Carrera GTS',
      slug: 'porsche-911-carrera-gts-2025',
      status: 'nuevo_ingreso' as const,
      featured: true,
      spotCertified: true,
      brand: brandMap['porsche'],
      category: catMap['deportivo'],
      priceAmount: 134990,
      currency: 'USD' as const,
      priceNote: 'Historial de servicio verificado',
      acceptsTradeIn: true,
      financingAvailable: true,
      year: 2025,
      mileageKm: 4800,
      transmission: 'doble_embrague' as const,
      fuelType: 'gasolina' as const,
      drivetrain: 'rwd' as const,
      engine: '3.0L Boxer Biturbo 6 Cilindros',
      horsepower: '473 HP',
      exteriorColor: 'Plata Chalk Satinado',
      interiorColor: 'Alcántara / Cuero Negro GTS',
      origin: 'agencia' as const,
      wheels: 'R20/R21 Center-Lock',
      isArmored: false,
      stockCode: 'AS-2602',
      primaryImage: porscheImg || fallbackImg,
      description:
        'Porsche 911 Carrera GTS en estado de colección. Equipado con transmisión PDK de 8 velocidades, paquete Sport Chrono y escape deportivo original.',
      highlights: [
        { label: 'Transmisión PDK de 8 velocidades' },
        { label: 'Paquete Sport Chrono' },
        { label: 'Rines Center-Lock GTS' },
        { label: 'Escape deportivo con válvulas activas' },
      ],
    },
    {
      title: 'Toyota Land Cruiser Prado VX',
      slug: 'toyota-land-cruiser-prado-vx-2025',
      status: 'nuevo_ingreso' as const,
      featured: true,
      spotCertified: true,
      brand: brandMap['toyota'],
      category: catMap['camioneta'],
      priceAmount: 82500,
      currency: 'USD' as const,
      acceptsTradeIn: true,
      financingAvailable: true,
      year: 2025,
      mileageKm: 9400,
      transmission: 'automatica' as const,
      fuelType: 'diesel' as const,
      drivetrain: '4x4' as const,
      engine: '2.8L Turbo Diésel 4 Cilindros',
      horsepower: '201 HP',
      exteriorColor: 'Blanco Perla',
      interiorColor: 'Cuero Marrón',
      origin: 'agencia' as const,
      wheels: 'R18 Aleación Toyota',
      isArmored: false,
      stockCode: 'AS-2603',
      primaryImage: pradoImg || fallbackImg,
      description:
        'Nueva línea Land Cruiser Prado VX de agencia con garantía vigente. Tracción 4x4 con bloqueo diferencial, tres filas de asientos y pantalla multimedia de última generación.',
      highlights: [
        { label: 'De agencia con récord completo' },
        { label: '3 filas de asientos en cuero' },
        { label: 'Selector Multi-Terrain 4x4' },
        { label: 'Coolbox central y cargador inalámbrico' },
      ],
    },
    {
      title: 'Mitsubishi Pajero GLS 4x4',
      slug: 'mitsubishi-pajero-gls-4x4-2017',
      status: 'disponible' as const,
      featured: true,
      spotCertified: true,
      brand: brandMap['mitsubishi'],
      category: catMap['camioneta'],
      priceAmount: 149990,
      currency: 'GTQ' as const,
      priceNote: 'Financiamiento disponible hasta 48 meses',
      acceptsTradeIn: true,
      financingAvailable: true,
      year: 2017,
      mileageKm: 127000,
      transmission: 'tiptronic' as const,
      fuelType: 'gasolina' as const,
      drivetrain: '4x4' as const,
      engine: '3.8L V6 MIVEC',
      horsepower: '250 HP',
      exteriorColor: 'Negro Metálico',
      interiorColor: 'Cuero Beige',
      origin: 'agencia' as const,
      wheels: 'R18 Aleación',
      isArmored: false,
      stockCode: 'AS-2604',
      primaryImage: monteroImg || fallbackImg,
      description:
        'Mitsubishi Pajero / Montero GLS 4x4 de agencia en excelente estado mecánico y estético. Mantenimientos al día y tapicería de cuero para 7 pasajeros.',
      highlights: [
        { label: 'Sistema Super Select 4WD' },
        { label: 'Capacidad para 7 pasajeros' },
        { label: 'Aire acondicionado tri-zona' },
        { label: 'Sensores y cámara de retroceso' },
      ],
    },
    {
      title: 'Mercedes-AMG GLE 53 Coupé',
      slug: 'mercedes-amg-gle-53-coupe-2024',
      status: 'nuevo_ingreso' as const,
      featured: true,
      spotCertified: true,
      brand: brandMap['mercedes-benz'],
      category: catMap['coupe'],
      priceAmount: 108500,
      currency: 'USD' as const,
      acceptsTradeIn: true,
      financingAvailable: true,
      year: 2024,
      mileageKm: 14200,
      transmission: 'automatica' as const,
      fuelType: 'hibrido' as const,
      drivetrain: 'awd' as const,
      engine: '3.0L Inline-6 Turbo Mild-Hybrid',
      horsepower: '429 HP',
      exteriorColor: 'Negro Obsidiana',
      interiorColor: 'Cuero Nappa Negro / Rojo',
      origin: 'agencia' as const,
      wheels: 'R21 AMG',
      isArmored: false,
      stockCode: 'AS-2605',
      primaryImage: bmwImg || fallbackImg,
      description:
        'Mercedes-AMG GLE 53 Coupé 4MATIC+ con suspensión neumática AMG Ride Control, sistema MBUX panorámico y sonido Burmester.',
      highlights: [
        { label: 'Suspensión neumática AMG Ride Control+' },
        { label: 'Audio Burmester Surround' },
        { label: 'Techo panorámico corredizo' },
        { label: 'Asistente activo de carril y punto ciego' },
      ],
    },
    {
      title: 'Audi Q8 S-Line Quattro',
      slug: 'audi-q8-s-line-quattro-2023',
      status: 'disponible' as const,
      featured: true,
      spotCertified: true,
      brand: brandMap['audi'],
      category: catMap['suv'],
      priceAmount: 76900,
      currency: 'USD' as const,
      acceptsTradeIn: true,
      financingAvailable: true,
      year: 2023,
      mileageKm: 28500,
      transmission: 'tiptronic' as const,
      fuelType: 'gasolina' as const,
      drivetrain: 'awd' as const,
      engine: '3.0L TFSI V6',
      horsepower: '335 HP',
      exteriorColor: 'Blanco Glaciar',
      interiorColor: 'Cuero Valcona Negro',
      origin: 'agencia' as const,
      wheels: 'R21 S-Line',
      isArmored: false,
      stockCode: 'AS-2606',
      primaryImage: pradoImg || fallbackImg,
      description:
        'Audi Q8 S-Line Quattro con Virtual Cockpit Plus, faros Matrix LED HD y acabados interiores en aluminio cepillado.',
      highlights: [
        { label: 'Faros Matrix LED HD' },
        { label: 'Audi Virtual Cockpit Plus' },
        { label: 'Cierre suave de puertas' },
        { label: 'Tracción integral Quattro' },
      ],
    },
    {
      title: 'Toyota Hilux SRV 4x4 Blindada',
      slug: 'toyota-hilux-srv-4x4-blindada-2023',
      status: 'disponible' as const,
      featured: false,
      spotCertified: true,
      brand: brandMap['toyota'],
      category: catMap['pick-up'],
      priceAmount: 435000,
      currency: 'GTQ' as const,
      priceNote: 'Blindaje certificado Nivel IIIA',
      acceptsTradeIn: true,
      financingAvailable: true,
      year: 2023,
      mileageKm: 41000,
      transmission: 'automatica' as const,
      fuelType: 'diesel' as const,
      drivetrain: '4x4' as const,
      engine: '2.8L Turbo Diésel',
      horsepower: '201 HP',
      exteriorColor: 'Negro Activo',
      interiorColor: 'Tela / Cuero Negro',
      origin: 'agencia' as const,
      wheels: 'R17 Todo Terreno',
      isArmored: true,
      armorLevel: 'Nivel IIIA completo (habitáculo y vidrios)',
      stockCode: 'AS-2607',
      primaryImage: monteroImg || fallbackImg,
      description:
        'Toyota Hilux SRV 4x4 con blindaje certificado Nivel IIIA, suspensión reforzada y mantenimiento completo en agencia.',
      highlights: [
        { label: 'Blindaje Nivel IIIA certificado' },
        { label: 'Suspensión reforzada para blindaje' },
        { label: 'Bloqueo de diferencial trasero' },
      ],
    },
    {
      title: 'Ford F-150 Raptor 4x4',
      slug: 'ford-f150-raptor-4x4-2024',
      status: 'reservado' as const,
      featured: false,
      spotCertified: true,
      brand: brandMap['ford'],
      category: catMap['pick-up'],
      priceAmount: 94500,
      currency: 'USD' as const,
      acceptsTradeIn: true,
      financingAvailable: true,
      year: 2024,
      mileageKm: 16800,
      transmission: 'automatica' as const,
      fuelType: 'gasolina' as const,
      drivetrain: '4x4' as const,
      engine: '3.5L EcoBoost High-Output V6',
      horsepower: '450 HP',
      exteriorColor: 'Negro Agate',
      interiorColor: 'Cuero Recaro Negro',
      origin: 'rodado' as const,
      wheels: 'R17 Beadlock BFGoodrich',
      isArmored: false,
      stockCode: 'AS-2608',
      primaryImage: monteroImg || fallbackImg,
      description:
        'Ford F-150 Raptor equipada con amortiguadores FOX Live Valve, escape activo y sistema de audio Bang & Olufsen.',
      highlights: [
        { label: 'Amortiguadores FOX Racing Live Valve' },
        { label: 'Audio Bang & Olufsen 18 bocinas' },
        { label: 'Cámara 360° y Pro Trailer Backup' },
      ],
    },
  ]

  for (const v of vehiclesData) {
    if (!v.primaryImage) continue
    await payload.create({
      collection: 'vehicles',
      data: v as never,
    })
  }

  payload.logger.info('Seed inicial de Auto Spot GT completado con éxito.')
}
