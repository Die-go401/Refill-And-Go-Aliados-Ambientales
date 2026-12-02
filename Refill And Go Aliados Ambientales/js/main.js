(() => {
  const STORAGE_KEY = "refill_go_aliado_portal_v3";
  const app = document.querySelector("#app");
  const modalRoot = document.querySelector("#modal-root");
  const toast = document.querySelector("#toast");

  const ASSETS = {
    logo: "../assets/icons/refill.svg",
    box: "../assets/icons/box.svg",
    drop: "../assets/icons/drop.svg",
    check: "../assets/icons/check.svg",
    checkDark: "../assets/icons/check-dark.svg",
    search: "../assets/icons/search.svg",
    scan: "../assets/icons/scan.svg",
    system: "../assets/images/circular-system.svg",
    scanner: "../assets/images/scanner-frame.svg",
    qr: "../assets/images/qr-seal.svg",
    signature: "../assets/images/signature.svg",
    plant: "../assets/images/plant-facility.png",
    loginPhoto: "../assets/images/login-containers.png",
  };

  // ============================================================
  // GENERADOR REAL DE HISTORIAL CRONOLÓGICO MULTI-PÁGINA
  // ============================================================
  function buildContainerHistory(seedEvents, totalRows, startShop) {
    const shops = ["Café La Botica", "Café Brote", "Panadería Sol", "Juguería Raíz", "Kiosko del Parque"];
    const rows = [...seedEvents];
    let day = 29;
    let month = 9;
    let lotNum = 123;
    const cycleTypes = [
      { event: "Devolución", category: "Devoluciones" },
      { event: "Préstamo", category: "Préstamos" },
      { event: "Despacho", category: "Despacho" },
      { event: "Lavado", category: "Lavados" },
    ];
    let idx = 0;
    while (rows.length < totalRows) {
      const c = cycleTypes[idx % cycleTypes.length];
      const shop = shops[(idx + (startShop || 0)) % shops.length];
      const dd = String(day).padStart(2, "0");
      const mm = String(month).padStart(2, "0");
      const hh = String(8 + ((idx * 3) % 11)).padStart(2, "0");
      const mi = String((idx * 17) % 60).padStart(2, "0");
      const lotCode = c.event === "Préstamo" ? "—" : `LOT-2026-${String(lotNum).padStart(4, "0")}`;
      const place =
        c.event === "Lavado"
          ? "Acopio Verde Lima"
          : c.event === "Despacho"
            ? `Acopio Verde → ${shop}`
            : shop;
      rows.push({
        date: `${dd}/${mm} ${hh}:${mi}`,
        event: c.event,
        category: c.category,
        place,
        lot: lotCode,
      });
      idx += 1;
      if (idx % 2 === 0) {
        day -= 1;
        if (day < 1) {
          month = month > 1 ? month - 1 : 12;
          day = month === 2 ? 28 : 30;
        }
      }
      if (idx % 4 === 0) lotNum = Math.max(10, lotNum - 1);
    }
    return rows;
  }

  // ============================================================
  // ESTADO INICIAL COMPLETO Y REALISTA
  // ============================================================
  function createInitialState() {
    return {
      loggedIn: false,
      route: "login",
      lastUpdated: "14:32",
      nextLotNumber: 148,
      nextCertNumber: 187,
      nextTicketNumber: 412,
      plant: {
        name: "Acopio Verde Lima",
        shortAddress: "Ate · Av. Separadora Industrial 1250",
        address: "Av. Separadora Industrial 1250, Ate",
        email: "operaciones@acopioverde.pe",
        manager: "Mateo Benavides",
        role: "Gestor de planta",
        inventoryTotal: 1240,
        washingBaseOffset: 120, // + 180 + 120 en lavado = 420 iniciales
        readyBaseOffset: 756,   // + 64 + 40 listos = 860 iniciales
        editingProfile: false,
        team: [
          { name: "Mateo Benavides", role: "Gestor de planta" },
          { name: "Lucía Paredes", role: "Coordinadora ambiental" },
          { name: "Diego Rojas", role: "Operador de higienización" },
        ],
        notifications: {
          operational: true,
          wasteAlert: true,
          marketing: false,
        },
      },
      receptionPeriod: "Hoy",
      receptionSearch: "",
      scanLotIndex: 0,
      scannedLotPool: [
        { code: "LOT-2026-0148", shop: "Café La Botica", count: 150, obs: "Escaneado por QR en zona de recepción" },
        { code: "LOT-2026-0149", shop: "Café Brote", count: 85, obs: "2 jabas cerradas con precinto verde" },
        { code: "LOT-2026-0150", shop: "Kiosko del Parque", count: 72, obs: "Retorno semanal de parque Kennedy" },
      ],
      pendingRegisterLot: {
        code: "LOT-2026-0148",
        shop: "Café La Botica",
        count: 150,
        obs: "",
      },
      lots: [
        { code: "LOT-2026-0147", shop: "Café Brote", count: 96, date: "08/10/2026", time: "13:05", period: "Hoy", status: "En planta", tone: "neutral", tag: "", seal: "" },
        { code: "LOT-2026-0146", shop: "Panadería Sol", count: 64, date: "08/10/2026", time: "11:40", period: "Hoy", status: "Listo para despacho", tone: "green", tag: "SIN-2026-0146", seal: "SIN-2026-0146", temp: "84 °C", solution: "Amonio cuaternario · 200 ppm", signedAt: "12:18" },
        { code: "LOT-2026-0145", shop: "Zona Miraflores", count: 210, date: "08/10/2026", time: "10:15", period: "Hoy", status: "En planta", tone: "neutral", tag: "", seal: "" },
        { code: "LOT-2026-0144", shop: "Café Mercado Verde", count: 180, date: "08/10/2026", time: "09:30", period: "Hoy", status: "En lavado", tone: "yellow", tag: "82 °C · 25 min", seal: "" },
        { code: "LOT-2026-0143", shop: "Juguería Raíz", count: 120, date: "08/10/2026", time: "08:50", period: "Hoy", status: "En lavado", tone: "yellow", tag: "Control microbiológico", seal: "" },
        { code: "LOT-2026-0142", shop: "Kiosko del Parque", count: 40, date: "08/10/2026", time: "08:10", period: "Hoy", status: "Listo para despacho", tone: "green", tag: "SIN-2026-0142", seal: "SIN-2026-0142", temp: "85 °C", solution: "Amonio cuaternario · 200 ppm", signedAt: "09:20" },
        { code: "LOT-2026-0139", shop: "Café La Botica", count: 100, date: "05/10/2026", time: "15:10", period: "Esta semana", status: "Entregado", tone: "neutral", tag: "SIN-2026-0139", seal: "SIN-2026-0139" },
        { code: "LOT-2026-0136", shop: "Panadería Sol", count: 88, date: "04/10/2026", time: "11:25", period: "Esta semana", status: "Entregado", tone: "neutral", tag: "SIN-2026-0136", seal: "SIN-2026-0136" },
        { code: "LOT-2026-0131", shop: "Café Brote", count: 120, date: "02/10/2026", time: "09:40", period: "Este mes", status: "Entregado", tone: "neutral", tag: "SIN-2026-0131", seal: "SIN-2026-0131" },
      ],
      washDrafts: {},
      selectedTechnicalLot: "LOT-2026-0147",
      lastRegisteredLot: {
        code: "LOT-2026-0148",
        shop: "Café La Botica",
        count: 150,
        prevInventory: 1240,
      },
      lastApprovedLot: {
        code: "LOT-2026-0146",
        shop: "Panadería Sol",
        count: 64,
        temp: "85 °C",
        solution: "Amonio cuaternario",
        seal: "SIN-2026-0146",
        signedAt: "14:58",
      },
      dispatchSelection: {
        shop: "Café La Botica · Miraflores",
        selectedCodes: ["LOT-2026-0146"],
        date: "09/10/2026 · 08:00",
        route: "Ruta Sur 03",
      },
      lastDispatch: {
        codes: ["LOT-2026-0146"],
        totalCount: 64,
        shop: "Panadería Sol",
        date: "09/10/2026 · 08:00",
        route: "Ruta Sur 03",
        createdAt: "08 oct 2026 · 15:05",
        step: 1, // 1 = programado, 2 = en ruta, 3 = entregado
      },
      quality: {
        period: "Octubre 2026",
        selectedShop: "Todos los comercios",
        contactShop: "Café Mercado Verde",
        lastSent: {
          to: "contacto@cafemercadoverde.pe",
          date: "08 oct 2026 · 14:50",
          attachment: "Reporte de calidad octubre 2026.pdf",
          subject: "Recomendaciones para reducir la merma de tus lotes",
        },
        sentHistory: [],
        byPeriod: {
          "Octubre 2026": {
            mermaPeriod: "11.4%",
            lotsAnalyzed: 38,
            contaminatedLots: 14,
            lotBars: [
              { lot: "0141", total: 11, organic: 6, grease: 3, damage: 2 },
              { lot: "0142", total: 9, organic: 5, grease: 2, damage: 2 },
              { lot: "0143", total: 7, organic: 4, grease: 2, damage: 1 },
              { lot: "0144", total: 9, organic: 5, grease: 3, damage: 1 },
              { lot: "0145", total: 7, organic: 3, grease: 3, damage: 1 },
              { lot: "0146", total: 5, organic: 2, grease: 2, damage: 1 },
            ],
            shops: [
              {
                name: "Café Mercado Verde",
                email: "contacto@cafemercadoverde.pe",
                merma: 18.0,
                status: "Alerta",
                tone: "red",
                causes: { organic: 9, grease: 6, damage: 3 },
                weekly: [
                  { label: "Sem 1", total: 12, organic: 6, grease: 4, damage: 2 },
                  { label: "Sem 2", total: 13, organic: 7, grease: 4, damage: 2 },
                  { label: "Sem 3", total: 15, organic: 8, grease: 5, damage: 2 },
                  { label: "Sem 4", total: 18, organic: 9, grease: 6, damage: 3 },
                ],
                suggestion: "Coordina con el comercio un enjuague previo antes de devolver los envases.",
              },
              {
                name: "Panadería Sol",
                email: "contacto@panaderiasol.pe",
                merma: 16.2,
                status: "Alerta",
                tone: "red",
                causes: { organic: 8, grease: 5.2, damage: 3 },
                weekly: [
                  { label: "Sem 1", total: 11, organic: 5, grease: 4, damage: 2 },
                  { label: "Sem 2", total: 13, organic: 6, grease: 4, damage: 3 },
                  { label: "Sem 3", total: 14, organic: 7, grease: 5, damage: 2 },
                  { label: "Sem 4", total: 16, organic: 8, grease: 5, damage: 3 },
                ],
                suggestion: "Refuerza la separación de restos de grasa en el punto de acopio.",
              },
              {
                name: "Juguería Raíz",
                email: "operaciones@jugueriaraiz.pe",
                merma: 9.4,
                status: "Atención",
                tone: "yellow",
                causes: { organic: 5.4, grease: 2, damage: 2 },
                weekly: [
                  { label: "Sem 1", total: 8, organic: 4, grease: 2, damage: 2 },
                  { label: "Sem 2", total: 9, organic: 5, grease: 2, damage: 2 },
                  { label: "Sem 3", total: 9, organic: 5, grease: 2, damage: 2 },
                  { label: "Sem 4", total: 9, organic: 5, grease: 2, damage: 2 },
                ],
                suggestion: "Mantén el drenado de pulpa antes de apilar los envases.",
              },
              {
                name: "Café La Botica",
                email: "contacto@cafelabotica.pe",
                merma: 7.8,
                status: "Normal",
                tone: "green",
                causes: { organic: 4, grease: 2.3, damage: 1.5 },
                weekly: [
                  { label: "Sem 1", total: 7, organic: 4, grease: 2, damage: 1 },
                  { label: "Sem 2", total: 8, organic: 4, grease: 2, damage: 2 },
                  { label: "Sem 3", total: 8, organic: 4, grease: 2, damage: 2 },
                  { label: "Sem 4", total: 8, organic: 4, grease: 2, damage: 2 },
                ],
                suggestion: "Desempeño dentro de los parámetros esperados.",
              },
              {
                name: "Café Brote",
                email: "hola@cafebrote.pe",
                merma: 5.1,
                status: "Normal",
                tone: "green",
                causes: { organic: 2.5, grease: 1.6, damage: 1 },
                weekly: [
                  { label: "Sem 1", total: 5, organic: 2, grease: 2, damage: 1 },
                  { label: "Sem 2", total: 5, organic: 3, grease: 1, damage: 1 },
                  { label: "Sem 3", total: 5, organic: 2, grease: 2, damage: 1 },
                  { label: "Sem 4", total: 5, organic: 3, grease: 1, damage: 1 },
                ],
                suggestion: "Excelente práctica de devolución limpia.",
              },
            ],
          },
          "Septiembre 2026": {
            mermaPeriod: "9.8%",
            lotsAnalyzed: 34,
            contaminatedLots: 10,
            lotBars: [
              { lot: "0118", total: 9, organic: 4, grease: 3, damage: 2 },
              { lot: "0119", total: 8, organic: 4, grease: 2, damage: 2 },
              { lot: "0120", total: 10, organic: 5, grease: 3, damage: 2 },
              { lot: "0121", total: 7, organic: 4, grease: 2, damage: 1 },
              { lot: "0122", total: 6, organic: 3, grease: 2, damage: 1 },
              { lot: "0123", total: 8, organic: 4, grease: 3, damage: 1 },
            ],
            shops: [
              {
                name: "Café Mercado Verde",
                email: "contacto@cafemercadoverde.pe",
                merma: 14.5,
                status: "Atención",
                tone: "yellow",
                causes: { organic: 7.5, grease: 4.5, damage: 2.5 },
                weekly: [
                  { label: "Sem 1", total: 12, organic: 6, grease: 4, damage: 2 },
                  { label: "Sem 2", total: 13, organic: 7, grease: 4, damage: 2 },
                  { label: "Sem 3", total: 14, organic: 7, grease: 5, damage: 2 },
                  { label: "Sem 4", total: 15, organic: 8, grease: 5, damage: 2 },
                ],
                suggestion: "Mantener el enjuague previo para no superar el umbral del 15%.",
              },
              {
                name: "Panadería Sol",
                email: "contacto@panaderiasol.pe",
                merma: 15.6,
                status: "Alerta",
                tone: "red",
                causes: { organic: 7.6, grease: 5.5, damage: 2.5 },
                weekly: [
                  { label: "Sem 1", total: 13, organic: 6, grease: 5, damage: 2 },
                  { label: "Sem 2", total: 14, organic: 7, grease: 5, damage: 2 },
                  { label: "Sem 3", total: 15, organic: 7, grease: 5, damage: 3 },
                  { label: "Sem 4", total: 16, organic: 8, grease: 6, damage: 2 },
                ],
                suggestion: "Separar envases con exceso de grasa antes del acopio.",
              },
              {
                name: "Juguería Raíz",
                email: "operaciones@jugueriaraiz.pe",
                merma: 8.6,
                status: "Normal",
                tone: "green",
                causes: { organic: 4.6, grease: 2.2, damage: 1.8 },
                weekly: [
                  { label: "Sem 1", total: 8, organic: 4, grease: 2, damage: 2 },
                  { label: "Sem 2", total: 8, organic: 4, grease: 2, damage: 2 },
                  { label: "Sem 3", total: 9, organic: 5, grease: 2, damage: 2 },
                  { label: "Sem 4", total: 9, organic: 5, grease: 2, damage: 2 },
                ],
                suggestion: "Operación estable dentro del rango esperado.",
              },
              {
                name: "Café La Botica",
                email: "contacto@cafelabotica.pe",
                merma: 7.2,
                status: "Normal",
                tone: "green",
                causes: { organic: 3.7, grease: 2.1, damage: 1.4 },
                weekly: [
                  { label: "Sem 1", total: 7, organic: 4, grease: 2, damage: 1 },
                  { label: "Sem 2", total: 7, organic: 4, grease: 2, damage: 1 },
                  { label: "Sem 3", total: 7, organic: 3, grease: 2, damage: 2 },
                  { label: "Sem 4", total: 8, organic: 4, grease: 2, damage: 2 },
                ],
                suggestion: "Desempeño dentro de los parámetros esperados.",
              },
              {
                name: "Café Brote",
                email: "hola@cafebrote.pe",
                merma: 4.9,
                status: "Normal",
                tone: "green",
                causes: { organic: 2.4, grease: 1.5, damage: 1.0 },
                weekly: [
                  { label: "Sem 1", total: 5, organic: 2, grease: 2, damage: 1 },
                  { label: "Sem 2", total: 5, organic: 3, grease: 1, damage: 1 },
                  { label: "Sem 3", total: 5, organic: 2, grease: 2, damage: 1 },
                  { label: "Sem 4", total: 5, organic: 3, grease: 1, damage: 1 },
                ],
                suggestion: "Excelente práctica de devolución limpia.",
              },
            ],
          },
        },
      },
      trace: {
        selectedId: "ENV-2026-089",
        notFoundQuery: "",
        scanIndex: 0,
        scanPool: ["ENV-2026-089", "ENV-2026-114", "ENV-2025-731"],
        historyFilter: "Todos",
        historyPage: 1,
        containers: {
          "ENV-2026-089": {
            id: "ENV-2026-089",
            location: "Café La Botica",
            locationSub: "Miraflores · desde el 08/10",
            rotations: 142,
            maxRotations: 200,
            shopsCount: 4,
            manufactured: "12/02/2026",
            status: "En circulación",
            tone: "green",
            retireReason: "",
            retireDate: "",
            retireTime: "",
            timeline: [
              { title: "Préstamo al cliente · Café La Botica", date: "08 oct 2026 · 09:12", done: true },
              { title: "Despacho a comercio · Acopio Verde → Café La Botica", date: "06 oct 2026 · 16:05", done: true },
              { title: "Lavado e higienización · LOT-2026-0139 · 85 °C", date: "05 oct 2026 · 13:20", done: true },
              { title: "Devolución · Café Brote", date: "04 oct 2026 · 10:48", done: true },
              { title: "Préstamo al cliente · Café Brote", date: "03 oct 2026 · 19:02", done: true },
            ],
            history: buildContainerHistory(
              [
                { date: "08/10 09:12", event: "Préstamo", category: "Préstamos", place: "Café La Botica", lot: "—" },
                { date: "06/10 16:05", event: "Despacho", category: "Despacho", place: "Acopio Verde → Café La Botica", lot: "LOT-2026-0139" },
                { date: "05/10 13:20", event: "Lavado", category: "Lavados", place: "Acopio Verde Lima", lot: "LOT-2026-0139" },
                { date: "04/10 10:48", event: "Devolución", category: "Devoluciones", place: "Café Brote", lot: "LOT-2026-0131" },
                { date: "03/10 19:02", event: "Préstamo", category: "Préstamos", place: "Café Brote", lot: "—" },
                { date: "01/10 09:40", event: "Despacho", category: "Despacho", place: "Acopio Verde → Café Brote", lot: "LOT-2026-0124" },
                { date: "30/09 15:30", event: "Lavado", category: "Lavados", place: "Acopio Verde Lima", lot: "LOT-2026-0124" },
              ],
              42,
              0,
            ),
          },
          "ENV-2026-114": {
            id: "ENV-2026-114",
            location: "Planta",
            locationSub: "Devuelto hoy a las 13:40",
            rotations: 160,
            maxRotations: 200,
            shopsCount: 5,
            manufactured: "15/01/2026",
            status: "Alerta de desgaste",
            tone: "yellow",
            retireReason: "",
            retireDate: "",
            retireTime: "",
            timeline: [
              { title: "Devolución a planta · Acopio Verde Lima", date: "08 oct 2026 · 13:40", done: true },
              { title: "Alerta de desgaste alcanzada (160/200 usos)", date: "08 oct 2026 · 13:42", done: true },
              { title: "Préstamo al cliente · Café La Botica", date: "06 oct 2026 · 11:15", done: true },
              { title: "Lavado e higienización · LOT-2026-0136 · 84 °C", date: "04 oct 2026 · 15:10", done: true },
            ],
            history: buildContainerHistory(
              [
                { date: "08/10 13:40", event: "Devolución", category: "Devoluciones", place: "Acopio Verde Lima", lot: "LOT-2026-0148" },
                { date: "06/10 11:15", event: "Préstamo", category: "Préstamos", place: "Café La Botica", lot: "—" },
                { date: "04/10 15:10", event: "Lavado", category: "Lavados", place: "Acopio Verde Lima", lot: "LOT-2026-0136" },
                { date: "02/10 18:22", event: "Devolución", category: "Devoluciones", place: "Panadería Sol", lot: "LOT-2026-0136" },
              ],
              35,
              1,
            ),
          },
          "ENV-2025-731": {
            id: "ENV-2025-731",
            location: "Planta",
            locationSub: "Reciclado final",
            rotations: 200,
            maxRotations: 200,
            shopsCount: 7,
            manufactured: "10/09/2025",
            status: "Retirado",
            tone: "neutral",
            retireReason: "vida útil cumplida",
            retireDate: "02/10/2026",
            retireTime: "11:10 h",
            timeline: [
              { title: "Retirado / Reciclado final", date: "02 oct 2026 · 11:10", done: true },
              { title: "Devolución a planta · Café Brote", date: "01 oct 2026 · 17:05", done: true },
              { title: "Lavado e higienización · LOT-2026-0120 · 83 °C", date: "28 sep 2026 · 10:20", done: true },
            ],
            history: buildContainerHistory(
              [
                { date: "02/10 11:10", event: "Retiro", category: "Lavados", place: "Acopio Verde Lima", lot: "LOT-2026-0120" },
                { date: "01/10 17:05", event: "Devolución", category: "Devoluciones", place: "Café Brote", lot: "LOT-2026-0120" },
              ],
              28,
              2,
            ),
          },
          "ENV-2026-042": {
            id: "ENV-2026-042",
            location: "Panadería Sol",
            locationSub: "San Isidro · desde el 07/10",
            rotations: 98,
            maxRotations: 200,
            shopsCount: 3,
            manufactured: "03/03/2026",
            status: "En circulación",
            tone: "green",
            retireReason: "",
            retireDate: "",
            retireTime: "",
            timeline: [
              { title: "Préstamo al cliente · Panadería Sol", date: "07 oct 2026 · 16:40", done: true },
              { title: "Despacho a comercio · Acopio Verde → Panadería Sol", date: "06 oct 2026 · 08:30", done: true },
              { title: "Lavado e higienización · LOT-2026-0136 · 85 °C", date: "05 oct 2026 · 14:15", done: true },
            ],
            history: buildContainerHistory(
              [
                { date: "07/10 16:40", event: "Préstamo", category: "Préstamos", place: "Panadería Sol", lot: "—" },
                { date: "06/10 08:30", event: "Despacho", category: "Despacho", place: "Acopio Verde → Panadería Sol", lot: "LOT-2026-0136" },
                { date: "05/10 14:15", event: "Lavado", category: "Lavados", place: "Acopio Verde Lima", lot: "LOT-2026-0136" },
              ],
              21,
              3,
            ),
          },
        },
      },
      certificates: {
        period: "Octubre 2026",
        selectedShop: "Café La Botica",
        issuedYearBase: 11,
        byPeriod: {
          "Octubre 2026": [
            { shop: "Café La Botica", email: "contacto@cafelabotica.pe", returned: 250, status: "Listo para emitir", tone: "green", code: "CIA-2026-0187", issued: false, issuedDate: "" },
            { shop: "Café Brote", email: "hola@cafebrote.pe", returned: 318, status: "Listo para emitir", tone: "green", code: "CIA-2026-0188", issued: false, issuedDate: "" },
            { shop: "Panadería Sol", email: "contacto@panaderiasol.pe", returned: 126, status: "Emitido 02/10", tone: "neutral", code: "CIA-2026-0181", issued: true, issuedDate: "2 de octubre de 2026" },
            { shop: "Kiosko del Parque", email: "hola@kioskoparque.pe", returned: 40, status: "En progreso 40/100", tone: "yellow", code: "", issued: false, issuedDate: "" },
          ],
          "Septiembre 2026": [
            { shop: "Café La Botica", email: "contacto@cafelabotica.pe", returned: 228, status: "Emitido 30/09", tone: "neutral", code: "CIA-2026-0164", issued: true, issuedDate: "30 de septiembre de 2026" },
            { shop: "Café Brote", email: "hola@cafebrote.pe", returned: 290, status: "Emitido 30/09", tone: "neutral", code: "CIA-2026-0165", issued: true, issuedDate: "30 de septiembre de 2026" },
            { shop: "Panadería Sol", email: "contacto@panaderiasol.pe", returned: 118, status: "Emitido 29/09", tone: "neutral", code: "CIA-2026-0161", issued: true, issuedDate: "29 de septiembre de 2026" },
            { shop: "Juguería Raíz", email: "operaciones@jugueriaraiz.pe", returned: 112, status: "Emitido 28/09", tone: "neutral", code: "CIA-2026-0158", issued: true, issuedDate: "28 de septiembre de 2026" },
          ],
        },
      },
      shops: {
        selectedShop: "Café La Botica",
        search: "",
        items: [
          {
            name: "Café La Botica",
            zone: "Miraflores",
            address: "Av. La Paz 640",
            since: "marzo 2026",
            containers: 312,
            returnedMonth: 250,
            returnRate: "94%",
            merma: "7.8%",
            mermaOk: true,
            certStatus: "Listo para emitir",
            certTone: "green",
            email: "contacto@cafelabotica.pe",
            phone: "+51 987 654 321",
            lots: [
              { code: "LOT-2026-0148", date: "08/10", count: 150, status: "Despacho programado", tone: "green" },
              { code: "LOT-2026-0139", date: "05/10", count: 100, status: "Entregado", tone: "neutral" },
            ],
          },
          {
            name: "Café Brote",
            zone: "Miraflores",
            address: "Calle Berlín 420",
            since: "febrero 2026",
            containers: 405,
            returnedMonth: 318,
            returnRate: "96%",
            merma: "5.1%",
            mermaOk: true,
            certStatus: "Listo para emitir",
            certTone: "green",
            email: "hola@cafebrote.pe",
            phone: "+51 984 321 110",
            lots: [
              { code: "LOT-2026-0147", date: "08/10", count: 96, status: "En planta", tone: "neutral" },
              { code: "LOT-2026-0131", date: "04/10", count: 120, status: "Entregado", tone: "neutral" },
            ],
          },
          {
            name: "Panadería Sol",
            zone: "San Isidro",
            address: "Av. Conquistadores 710",
            since: "abril 2026",
            containers: 160,
            returnedMonth: 126,
            returnRate: "88%",
            merma: "16.2%",
            mermaOk: false,
            certStatus: "Emitido 02/10",
            certTone: "neutral",
            email: "contacto@panaderiasol.pe",
            phone: "+51 991 220 445",
            lots: [
              { code: "LOT-2026-0146", date: "08/10", count: 64, status: "Listo para despacho", tone: "green" },
            ],
          },
          {
            name: "Café Mercado Verde",
            zone: "Surquillo",
            address: "Av. Angamos Este 1120",
            since: "mayo 2026",
            containers: 220,
            returnedMonth: 180,
            returnRate: "82%",
            merma: "18.0%",
            mermaOk: false,
            certStatus: "En progreso",
            certTone: "yellow",
            email: "contacto@cafemercadoverde.pe",
            phone: "+51 992 840 120",
            lots: [
              { code: "LOT-2026-0144", date: "08/10", count: 180, status: "En lavado", tone: "yellow" },
            ],
          },
          {
            name: "Juguería Raíz",
            zone: "Barranco",
            address: "Av. Grau 380",
            since: "junio 2026",
            containers: 130,
            returnedMonth: 120,
            returnRate: "90%",
            merma: "9.4%",
            mermaOk: true,
            certStatus: "En progreso",
            certTone: "yellow",
            email: "operaciones@jugueriaraiz.pe",
            phone: "+51 986 512 908",
            lots: [
              { code: "LOT-2026-0143", date: "08/10", count: 120, status: "En lavado", tone: "yellow" },
            ],
          },
          {
            name: "Kiosko del Parque",
            zone: "Miraflores",
            address: "Parque Kennedy s/n",
            since: "agosto 2026",
            containers: 55,
            returnedMonth: 40,
            returnRate: "72%",
            merma: "4.0%",
            mermaOk: true,
            certStatus: "En progreso 40/100",
            certTone: "yellow",
            email: "hola@kioskoparque.pe",
            phone: "+51 980 411 290",
            lots: [
              { code: "LOT-2026-0142", date: "08/10", count: 40, status: "Listo para despacho", tone: "green" },
            ],
          },
        ],
      },
      reports: {
        district: "Miraflores",
        range: "Trimestral jul-sep 2026",
        plan: "Metas ambientales municipales 2026 · ODS 12",
        scheduledNotice: false,
        scheduledText: "El reporte de métricas se enviará el día 1 de cada mes a las 08:00.",
        datasets: {
          "Miraflores|Trimestral jul-sep 2026": {
            plastic: "412 kg",
            returnRate: "91%",
            co2: "1.2 t",
            months: [
              { label: "Julio", val: 120 },
              { label: "Agosto", val: 152 },
              { label: "Septiembre", val: 140 },
            ],
            goals: [
              { name: "Plástico evitado", target: "500 kg", current: "412 kg", pct: "82%" },
              { name: "Tasa de devolución", target: "90%", current: "91%", pct: "101%" },
              { name: "CO₂ no emitido", target: "1.5 t", current: "1.2 t", pct: "80%" },
              { name: "Comercios aliados", target: "30", current: "24", pct: "80%" },
            ],
          },
          "Miraflores|Trimestral abr-jun 2026": {
            plastic: "348 kg",
            returnRate: "88%",
            co2: "1.0 t",
            months: [
              { label: "Abril", val: 106 },
              { label: "Mayo", val: 118 },
              { label: "Junio", val: 124 },
            ],
            goals: [
              { name: "Plástico evitado", target: "450 kg", current: "348 kg", pct: "77%" },
              { name: "Tasa de devolución", target: "90%", current: "88%", pct: "98%" },
              { name: "CO₂ no emitido", target: "1.3 t", current: "1.0 t", pct: "77%" },
              { name: "Comercios aliados", target: "25", current: "20", pct: "80%" },
            ],
          },
          "San Isidro|Trimestral jul-sep 2026": {
            plastic: "326 kg",
            returnRate: "89%",
            co2: "0.95 t",
            months: [
              { label: "Julio", val: 98 },
              { label: "Agosto", val: 112 },
              { label: "Septiembre", val: 116 },
            ],
            goals: [
              { name: "Plástico evitado", target: "400 kg", current: "326 kg", pct: "82%" },
              { name: "Tasa de devolución", target: "90%", current: "89%", pct: "99%" },
              { name: "CO₂ no emitido", target: "1.2 t", current: "0.95 t", pct: "79%" },
              { name: "Comercios aliados", target: "20", current: "16", pct: "80%" },
            ],
          },
          "Barranco|Trimestral jul-sep 2026": {
            plastic: "268 kg",
            returnRate: "92%",
            co2: "0.78 t",
            months: [
              { label: "Julio", val: 82 },
              { label: "Agosto", val: 94 },
              { label: "Septiembre", val: 92 },
            ],
            goals: [
              { name: "Plástico evitado", target: "320 kg", current: "268 kg", pct: "84%" },
              { name: "Tasa de devolución", target: "90%", current: "92%", pct: "102%" },
              { name: "CO₂ no emitido", target: "0.9 t", current: "0.78 t", pct: "87%" },
              { name: "Comercios aliados", target: "15", current: "13", pct: "87%" },
            ],
          },
          "Surquillo|Trimestral jul-sep 2026": {
            plastic: "214 kg",
            returnRate: "84%",
            co2: "0.62 t",
            months: [
              { label: "Julio", val: 64 },
              { label: "Agosto", val: 72 },
              { label: "Septiembre", val: 78 },
            ],
            goals: [
              { name: "Plástico evitado", target: "280 kg", current: "214 kg", pct: "76%" },
              { name: "Tasa de devolución", target: "88%", current: "84%", pct: "95%" },
              { name: "CO₂ no emitido", target: "0.8 t", current: "0.62 t", pct: "78%" },
              { name: "Comercios aliados", target: "14", current: "10", pct: "71%" },
            ],
          },
        },
        autoSends: [
          { id: "as-1", recipient: "Gerencia ambiental Miraflores", freq: "Mensual · día 1", time: "08:00", format: "PDF", status: "Activo", tone: "green" },
        ],
        generated: [
          { district: "San Isidro", range: "Abr-Jun 2026", fullRange: "Trimestral abr-jun 2026", date: "02/07/2026" },
          { district: "Miraflores", range: "Abr-Jun 2026", fullRange: "Trimestral abr-jun 2026", date: "01/07/2026" },
        ],
      },
      help: {
        query: "",
        category: "Higiene e inocuidad",
        tickets: [],
        faqs: [
          {
            category: "Higiene e inocuidad",
            q: "¿Qué temperatura mínima exige el lavado?",
            a: "El lote debe alcanzar la temperatura mínima estandarizada de la planta (80 °C) antes de aprobar su inocuidad.",
            open: true,
          },
          {
            category: "Higiene e inocuidad",
            q: "¿Cuándo se emite el sello digital de inocuidad?",
            a: "Se genera automáticamente al aprobar el control microbiológico en el registro técnico de lavado.",
          },
          {
            category: "Higiene e inocuidad",
            q: "¿Qué pasa si un envase llega con grasa o restos?",
            a: "Se registra en Calidad y mermas con el tipo de contaminación correspondiente para alertar al comercio si supera el umbral del 15%.",
          },
          {
            category: "Higiene e inocuidad",
            q: "¿Cada cuánto se inspeccionan los envases por desgaste?",
            a: "Al alcanzar el 80% de su vida útil estimada (160 de 200 rotaciones), el sistema activa una alerta automática para inspección en el siguiente lavado.",
          },
          {
            category: "Comercios",
            q: "¿Cuándo puede un comercio recibir su certificado de impacto ambiental?",
            a: "Cuando supera el mínimo de 100 envases retornados en el periodo mensual. Se estima 25 g de plástico evitado por envase.",
          },
          {
            category: "Comercios",
            q: "¿Cómo se vinculan los lotes recibidos con cada comercio?",
            a: "Al registrar un lote en Recepción, el sistema actualiza automáticamente el historial del comercio, su tasa de retorno y su avance hacia el certificado mensual.",
          },
          {
            category: "Consumidores",
            q: "¿Cómo se consulta el historial de un envase individual?",
            a: "Ingresa el ID único (por ejemplo ENV-2026-089) o escanea el QR grabado en el envase desde el módulo de Trazabilidad.",
          },
          {
            category: "Eco-puntos",
            q: "¿Cómo se registran los lotes recibidos desde un eco-punto o zona?",
            a: "En Recepción de lotes selecciona la zona emisora correspondiente (como Zona Miraflores) o escanea el código QR del contenedor.",
          },
        ],
      },
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createInitialState();
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.plant || !parsed.lots) return createInitialState();
      return parsed;
    } catch {
      return createInitialState();
    }
  }

  let state = loadState();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }

  function nowTime() {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  }

  function nowDateShort() {
    const d = new Date();
    return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`;
  }

  function nowDateFull() {
    const d = new Date();
    return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
  }

  function nowDateLabel() {
    const months = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
    const d = new Date();
    return `${String(d.getDate()).padStart(2, "0")} ${months[d.getMonth()]} ${d.getFullYear()} · ${nowTime()}`;
  }

  function touchUpdated() {
    state.lastUpdated = nowTime();
    saveState();
  }

  // ============================================================
  // GENERADOR REAL DE PDF 1.4 (VALIDO Y NATIVO EN NAVEGADOR)
  // ============================================================
  function encodePdfWinAnsi(text) {
    const map = {
      "\u2014": "-",
      "\u2013": "-",
      "\u201c": '"',
      "\u201d": '"',
      "\u2018": "'",
      "\u2019": "'",
      "\u2192": "->",
      "\u2082": "2",
      "\u2713": "OK",
      "\u26a0": "!",
    };
    let clean = String(text ?? "");
    for (const [k, v] of Object.entries(map)) clean = clean.replaceAll(k, v);
    let out = "";
    for (let i = 0; i < clean.length; i += 1) {
      const ch = clean[i];
      const code = clean.charCodeAt(i);
      if (ch === "\\" || ch === "(" || ch === ")") out += "\\" + ch;
      else if (code >= 32 && code <= 126) out += ch;
      else if (code >= 160 && code <= 255) out += "\\" + code.toString(8).padStart(3, "0");
      else out += " ";
    }
    return out;
  }

  function downloadRealPDF(filename, title, subtitle, metaLines, sections) {
    const cmds = [];
    // Banner verde superior
    cmds.push("0.078 0.325 0.176 rg 0 740 595 102 re f");
    cmds.push("0.180 0.620 0.357 rg 0 734 595 6 re f");
    cmds.push(`1 1 1 rg BT /F2 17 Tf 44 802 Td (${encodePdfWinAnsi("Refill & Go · Portal de Aliados Ambientales")}) Tj ET`);
    cmds.push(`0.89 0.96 0.91 rg BT /F2 12 Tf 44 778 Td (${encodePdfWinAnsi(title)}) Tj ET`);
    cmds.push(`0.85 0.94 0.88 rg BT /F1 9.5 Tf 44 760 Td (${encodePdfWinAnsi(subtitle)}) Tj ET`);

    // Caja resumen superior
    const boxHeight = Math.max(46, metaLines.length * 18 + 18);
    const boxBottom = 716 - boxHeight;
    cmds.push(`0.910 0.961 0.925 rg 44 ${boxBottom} 507 ${boxHeight} re f`);
    let y = 716 - 20;
    metaLines.forEach((line) => {
      cmds.push(`0.078 0.325 0.176 rg BT /F1 10 Tf 58 ${y} Td (${encodePdfWinAnsi(line)}) Tj ET`);
      y -= 18;
    });

    y = boxBottom - 26;
    for (const sec of sections) {
      if (y < 110) break;
      cmds.push(`0.078 0.325 0.176 rg BT /F2 12.5 Tf 44 ${y} Td (${encodePdfWinAnsi(sec.title)}) Tj ET`);
      y -= 8;
      cmds.push(`0.84 0.89 0.86 RG 1 w 44 ${y} m 551 ${y} l S`);
      y -= 18;
      for (const [left, right] of sec.rows) {
        if (y < 76) break;
        cmds.push(`0.122 0.165 0.141 rg BT /F1 10 Tf 48 ${y} Td (${encodePdfWinAnsi(left)}) Tj ET`);
        if (right !== undefined && right !== "") {
          cmds.push(`0.078 0.325 0.176 rg BT /F2 10 Tf 315 ${y} Td (${encodePdfWinAnsi(right)}) Tj ET`);
        }
        y -= 17;
      }
      y -= 12;
    }

    // Pie de página
    cmds.push("0.894 0.910 0.898 RG 0.8 w 44 58 m 551 58 l S");
    cmds.push(
      `0.420 0.447 0.502 rg BT /F1 8.8 Tf 44 42 Td (${encodePdfWinAnsi(
        `Emitido por ${state.plant.name} · ${state.plant.manager} · Generado ${nowDateFull()} ${nowTime()} h`,
      )}) Tj ET`,
    );

    const streamStr = cmds.join("\n");
    const objs = [
      "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
      "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
      "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n",
      "4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\nendobj\n",
      "5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>\nendobj\n",
      `6 0 obj\n<< /Length ${streamStr.length} >>\nstream\n${streamStr}\nendstream\nendobj\n`,
    ];

    let pdf = "%PDF-1.4\n";
    const offsets = [0];
    objs.forEach((obj) => {
      offsets.push(pdf.length);
      pdf += obj;
    });
    const xrefPos = pdf.length;
    pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
    for (let i = 1; i < offsets.length; i += 1) {
      pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
    }
    pdf += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`;

    const bytes = new Uint8Array(pdf.length);
    for (let i = 0; i < pdf.length; i += 1) bytes[i] = pdf.charCodeAt(i) & 0xff;
    const blob = new Blob([bytes], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename.endsWith(".pdf") ? filename : `${filename}.pdf`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2500);
    notify(`PDF descargado: ${a.download}`);
  }

  function downloadRealCSV(filename, headers, rows) {
    const csvCell = (val) => `"${String(val ?? "").replaceAll('"', '""')}"`;
    const lines = [headers.map(csvCell).join(","), ...rows.map((r) => r.map(csvCell).join(","))];
    const bom = "\uFEFF";
    const blob = new Blob([bom + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename.endsWith(".csv") ? filename : `${filename}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2500);
    notify(`Archivo Excel (CSV) descargado: ${a.download}`);
  }

  // ============================================================
  // HELPERS DE NEGOCIO Y UI
  // ============================================================
  function esc(str) {
    return String(str ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }

  function icon(src, className = "icon", alt = "") {
    return `<img class="${className}" src="${src}" alt="${alt}">`;
  }

  function button(label, route, type = "primary", extra = "") {
    return `<button class="btn ${type}" type="button" ${route ? `data-route="${route}"` : ""} ${extra}>${label}</button>`;
  }

  function detailRows(rows) {
    return `<div class="detail-rows">${rows
      .map(([label, value]) => `<div><span>${label}</span><strong>${value}</strong></div>`)
      .join("")}</div>`;
  }

  function notify(message) {
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(notify.timer);
    notify.timer = setTimeout(() => toast.classList.remove("show"), 3000);
  }

  function plasticFromContainers(count) {
    return `${((Number(count) * 25) / 1000).toFixed(1)} kg`;
  }

  function getTodayLots() {
    return state.lots.filter((l) => l.period === "Hoy");
  }

  function getWashingContainersCount() {
    const washingSum = state.lots
      .filter((l) => l.status === "En lavado")
      .reduce((acc, l) => acc + Number(l.count), 0);
    return washingSum + (state.plant.washingBaseOffset || 0);
  }

  function getReadyContainersCount() {
    const readySum = state.lots
      .filter((l) => l.status === "Listo para despacho")
      .reduce((acc, l) => acc + Number(l.count), 0);
    return Math.max(0, readySum + (state.plant.readyBaseOffset || 0));
  }

  function getAlertShopsCount() {
    const oct = state.quality.byPeriod["Octubre 2026"];
    return oct.shops.filter((s) => s.merma > 15).length;
  }

  function syncShopAndCertificateOnNewLot(shopName, count, lotCode) {
    const shop = state.shops.items.find((s) => s.name === shopName);
    if (shop) {
      shop.returnedMonth += count;
      shop.containers += count;
      shop.lots.unshift({ code: lotCode, date: nowDateShort(), count, status: "En planta", tone: "neutral" });
    }
    const octCerts = state.certificates.byPeriod["Octubre 2026"];
    let cert = octCerts.find((c) => c.shop === shopName);
    if (cert) {
      cert.returned += count;
      if (!cert.issued) {
        if (cert.returned >= 100) {
          cert.status = "Listo para emitir";
          cert.tone = "green";
          if (!cert.code) {
            cert.code = `CIA-2026-${String(state.nextCertNumber).padStart(4, "0")}`;
            state.nextCertNumber += 1;
          }
          if (shop) {
            shop.certStatus = "Listo para emitir";
            shop.certTone = "green";
          }
        } else {
          cert.status = `En progreso ${cert.returned}/100`;
          cert.tone = "yellow";
          if (shop) {
            shop.certStatus = cert.status;
            shop.certTone = "yellow";
          }
        }
      }
    }
  }

  function syncShopLotStatus(lotCode, newStatus, newTone) {
    state.shops.items.forEach((shop) => {
      const found = shop.lots.find((l) => l.code === lotCode);
      if (found) {
        found.status = newStatus;
        found.tone = newTone;
      }
    });
  }

  function setSidebarOpen(open) {
    const sidebar = document.querySelector("#sidebar");
    const backdrop = document.querySelector("#sidebar-backdrop");
    const menuBtn = document.querySelector("#menu-button");
    if (!sidebar || !backdrop) return;
    sidebar.classList.toggle("open", open);
    backdrop.classList.toggle("open", open);
    document.body.classList.toggle("menu-open", open);
    if (menuBtn) menuBtn.setAttribute("aria-expanded", String(open));
  }

  function openModal(html) {
    modalRoot.innerHTML = `<div class="modal-box" role="dialog" aria-modal="true">${html}</div>`;
    modalRoot.classList.remove("hidden");
    document.body.classList.add("modal-open");
  }

  function closeModal() {
    modalRoot.classList.add("hidden");
    modalRoot.innerHTML = "";
    document.body.classList.remove("modal-open");
  }

  // ============================================================
  // SHELL Y NAVEGACIÓN
  // ============================================================
  const navItems = [
    ["dashboard", "Inicio"],
    ["reception", "Recepción de lotes"],
    ["hygiene", "Higienización"],
    ["quality", "Calidad y mermas"],
    ["trace", "Trazabilidad"],
    ["certificates", "Certificados"],
    ["shops", "Comercios"],
    ["reports", "Reportes"],
    ["profile", "Perfil de la planta"],
    ["help", "Ayuda y soporte"],
  ];

  function renderShell(active, content) {
    app.innerHTML = `
      <div class="portal">
        <div class="sidebar-backdrop" id="sidebar-backdrop"></div>
        <aside class="sidebar" id="sidebar" aria-label="Menú principal">
          <div>
            <div class="sidebar-head">
              <div class="brand"><span class="brand-mark">${icon(ASSETS.logo)}</span><strong>Refill &amp; Go</strong></div>
              <button class="sidebar-close" id="sidebar-close" type="button" aria-label="Cerrar menú">&times;</button>
            </div>
            <p class="eyebrow">Portal de aliados</p>
            <nav>${navItems
              .map(
                ([route, label]) =>
                  `<button class="nav-item ${route === active ? "active" : ""}" type="button" data-route="${route}">${label}</button>`,
              )
              .join("")}</nav>
          </div>
          <div class="sidebar-footer">
            <p>Aliado ambiental · Menos<br>residuos. Más posibilidades.</p>
            <span>Refill &amp; Go · Versión 1.0</span>
          </div>
        </aside>
        <section class="workspace">
          <header class="topbar">
            <div class="topbar-left">
              <button class="menu-button" id="menu-button" type="button" aria-label="Abrir menú" aria-controls="sidebar" aria-expanded="false">&#9776;</button>
              <div class="topbar-plant">
                <strong>${esc(state.plant.name)}</strong>
                <span>${esc(state.plant.shortAddress)}</span>
              </div>
            </div>
            <div class="user">
              <div class="user-info">
                <strong>${esc(state.plant.manager)}</strong>
                <span>${esc(state.plant.role)}</span>
              </div>
              <button class="logout" type="button" id="logout-btn">Cerrar sesión</button>
            </div>
          </header>
          <main class="content">${content}</main>
        </section>
      </div>`;
  }

  function pageHead(path, title, description, badgeText = "Planta activa", badgeTone = "green") {
    return `<div class="page-head">
      <p class="breadcrumb">Portal de aliados / ${path}</p>
      <h1>${title}</h1>
      <p class="subtitle">${description}</p>
      <div class="updated"><span>Actualizado al entrar · ${esc(state.lastUpdated)} h</span><span class="badge ${badgeTone}">${badgeText}</span></div>
    </div>`;
  }

  // ============================================================
  // 01 · LOGIN
  // ============================================================
  function renderLogin() {
    app.innerHTML = `
      <main class="login-page">
        <section class="login-brand">
          <div class="brand"><span class="brand-mark">${icon(ASSETS.logo)}</span><strong>Refill &amp; Go</strong></div>
          <h1>Cada envase vuelve limpio.<br>Cada dato, verificado.</h1>
          <p>Gestiona lotes, calidad y certificados de tu planta en<br>un solo lugar.</p>
          <figure class="login-photo">
            <img src="${ASSETS.loginPhoto}" alt="Envases reutilizables limpios preparados para volver a circular">
            <figcaption>Envases listos para un nuevo ciclo</figcaption>
          </figure>
        </section>
        <section class="login-panel">
          <form class="login-form" id="login-form" novalidate>
            <h2>Ingresa a tu planta</h2>
            <p>Portal de aliados ambientales</p>
            <label>Correo institucional
              <input id="email" type="email" value="mateo.benavides@acopioverde.pe" required autocomplete="username">
            </label>
            <label>Contraseña
              <input id="password" type="password" value="Refill2026" minlength="6" required autocomplete="current-password">
            </label>
            <label class="terms"><input id="terms" type="checkbox" checked>
              <span>Acepto los <button class="inline-link" type="button" data-legal="terms">Términos del Servicio</button> y la <button class="inline-link" type="button" data-legal="privacy">Política de Protección de Datos</button></span>
            </label>
            <p class="form-error" id="login-error"></p>
            <button class="btn primary wide" type="submit">Ingresar</button>
            <button class="text-button" type="button" id="open-forgot-modal">¿Olvidaste tu contraseña?</button>
          </form>
        </section>
      </main>`;
  }

  // ============================================================
  // 02 · INICIO (DASHBOARD)
  // ============================================================
  function dashboardView() {
    const todayLots = getTodayLots();
    const totalToday = todayLots.reduce((sum, l) => sum + Number(l.count), 0);
    const washingCount = getWashingContainersCount();
    const readyCount = getReadyContainersCount();
    const alertCount = getAlertShopsCount();

    return `${pageHead("Inicio", "Hola, Mateo. Hoy cerramos el ciclo.", `Así va la planta en ${esc(state.plant.name)} · Jueves, 8 de octubre de 2026`)}
      <section class="metric-grid">
        <article class="metric"><div><span>Lotes recibidos hoy</span>${icon(ASSETS.box)}</div><strong>${todayLots.length}</strong><small>${totalToday.toLocaleString("en-US")} envases ingresaron a planta</small></article>
        <article class="metric"><div><span>En higienización</span>${icon(ASSETS.drop)}</div><strong>${washingCount.toLocaleString("en-US")}</strong><small>Lotes en proceso de lavado</small></article>
        <article class="metric tinted"><div><span>Listos para despacho</span>${icon(ASSETS.check)}</div><strong>${readyCount.toLocaleString("en-US")}</strong><small>Con sello digital de inocuidad</small></article>
      </section>
      <h2 class="section-title">Todo lo que necesitas, a un paso</h2>
      <section class="action-grid">
        ${actionCard(ASSETS.box, "Registrar lote", "Ingresa envases por comercio o zona.", "Registrar lote", "reception", true)}
        ${actionCard(ASSETS.drop, "Higienizar lote", "Registra lavado, control y sello.", "Higienizar lote", "hygiene")}
        ${actionCard(ASSETS.search, "Consultar trazabilidad", "Historial completo por envase.", "Consultar trazabilidad", "trace")}
      </section>
      <section class="dashboard-bottom">
        <article class="cycle-banner">
          <div>
            <h2>Cada envase, de ida y vuelta.</h2>
            <p>Un código, un lote y trazabilidad real. Sin planillas manuales.</p>
          </div>
          ${icon(ASSETS.system, "system-illustration", "Ciclo de reutilización")}
        </article>
        <article class="alert-card clickable" data-route="quality">
          <h3>Comercios en alerta</h3>
          <strong>${alertCount}</strong>
          <p>Superan el 15% de merma este mes. Revisa las causas en Calidad y mermas.</p>
        </article>
      </section>`;
  }

  function actionCard(src, title, copy, cta, route, primary = false) {
    return `<article class="action-card">${icon(src, "action-icon")}<h3>${title}</h3><p>${copy}</p>
      ${button(cta, route, primary ? "primary wide" : "outline wide")}</article>`;
  }

  // ============================================================
  // 03 - 06 · RECEPCIÓN DE LOTES
  // ============================================================
  function getFilteredReceptionLots() {
    const p = state.receptionPeriod;
    const q = state.receptionSearch.trim().toLowerCase();
    return state.lots.filter((l) => {
      const periodOk =
        p === "Este mes"
          ? true
          : p === "Esta semana"
            ? l.period === "Hoy" || l.period === "Esta semana"
            : l.period === "Hoy";
      const queryOk = !q || `${l.code} ${l.shop} ${l.status}`.toLowerCase().includes(q);
      return periodOk && queryOk;
    });
  }

  function lotRows(items) {
    if (!items.length) {
      return `<div class="table-row"><span style="grid-column:1/-1;color:var(--muted)">No se encontraron lotes con ese criterio.</span></div>`;
    }
    return items
      .map(
        (l) =>
          `<div class="table-row clickable" role="row" data-inspect-lot="${esc(l.code)}">
            <strong>${esc(l.code)}</strong>
            <span>${esc(l.shop)}</span>
            <span>${l.count}</span>
            <span>${esc(l.time)}</span>
            <span><em class="badge ${l.tone}">${esc(l.status)}</em></span>
          </div>`,
      )
      .join("");
  }

  function receptionView() {
    const filtered = getFilteredReceptionLots();
    const totalPeriodLots = state.lots.filter((l) =>
      state.receptionPeriod === "Este mes"
        ? true
        : state.receptionPeriod === "Esta semana"
          ? l.period === "Hoy" || l.period === "Esta semana"
          : l.period === "Hoy",
    );
    const totalContainers = filtered.reduce((sum, l) => sum + Number(l.count), 0);
    const subtitleMap = {
      Hoy: "Todos los lotes que ingresaron a planta hoy.",
      "Esta semana": "Lotes recibidos durante los últimos 7 días.",
      "Este mes": "Historial completo de ingresos de octubre 2026.",
    };
    return `${pageHead("Recepción de lotes", "Recepción de lotes", subtitleMap[state.receptionPeriod] || subtitleMap.Hoy)}
      <div class="toolbar">
        <label class="search-field"><input id="lot-search" value="${esc(state.receptionSearch)}" placeholder="Buscar por código o comercio">${icon(ASSETS.search)}</label>
        <div class="toolbar-actions">
          <select id="reception-period" aria-label="Periodo">
            ${["Hoy", "Esta semana", "Este mes"]
              .map((opt) => `<option ${state.receptionPeriod === opt ? "selected" : ""}>${opt}</option>`)
              .join("")}
          </select>
          <button class="btn outline" type="button" data-route="scan">${icon(ASSETS.scan)} Escanear lote</button>
          <button class="btn primary" type="button" id="go-new-register">Registrar lote</button>
        </div>
      </div>
      <section class="table-card">
        <div class="lot-table" role="table">
          <div class="table-row table-head" role="row"><span>Lote</span><span>Comercio o zona emisor</span><span>Envases</span><span>Llegada</span><span>Estado</span></div>
          <div id="lot-rows">${lotRows(filtered)}</div>
        </div>
        <p id="table-summary">Mostrando ${filtered.length} de ${totalPeriodLots.length} lotes · Total (${esc(state.receptionPeriod.toLowerCase())}): ${totalContainers.toLocaleString("en-US")} envases</p>
      </section>`;
  }

  function scanView() {
    const scanned = state.scannedLotPool[state.scanLotIndex % state.scannedLotPool.length];
    return `${pageHead("Recepción de lotes / Escanear", "Escanear lote", "Lee el QR del contenedor para completar el registro.")}
      <section class="split scan-layout">
        <div class="scanner" id="lot-scanner-box">
          <div class="scanner-stage">
            <img src="${ASSETS.scanner}" alt="Marco de escaneo QR">
            <span class="scanner-beam"></span>
          </div>
          <span class="scanner-status" id="lot-scanner-status">Apunta al código QR del contenedor</span>
        </div>
        <div>
          <article class="success-panel" id="lot-detected-card">
            <h3>${icon(ASSETS.checkDark)} Lote detectado</h3>
            ${detailRows([
              ["Código", esc(scanned.code)],
              ["Comercio emisor", esc(scanned.shop)],
              ["Envases", String(scanned.count)],
            ])}
          </article>
          <div class="stack-actions">
            <button class="btn primary wide" type="button" id="use-scanned-lot">Usar datos en el registro</button>
            <button class="btn outline wide" type="button" id="rescan-lot-btn">Escanear de nuevo</button>
          </div>
        </div>
      </section>`;
  }

  function registerView() {
    const recent3 = getTodayLots().slice(0, 3);
    const pending = state.pendingRegisterLot;
    const shopOptions = [
      ...state.shops.items.map((s) => ({ value: s.name, label: `${s.name} · ${s.zone}` })),
      { value: "Zona Miraflores", label: "Zona Miraflores · Eco-punto" },
      { value: "Zona Barranco", label: "Zona Barranco · Eco-punto" },
    ];
    return `${pageHead("Recepción de lotes / Registro de lotes", "Registro de lotes", "Clasifica cada lote por comercio o zona de origen.")}
      <section class="form-layout">
        <form class="card form-card" id="register-form" novalidate><h2>Datos del lote</h2>
          <div class="two-columns">
            <label>Código del lote<input id="reg-code" value="${esc(pending.code)}" required></label>
            <label>Fecha y hora de llegada<input class="disabled" value="08/10/2026 · ${esc(nowTime())}" readonly></label>
          </div>
          <label>Comercio o zona emisor
            <select id="reg-shop">
              ${shopOptions
                .map((o) => `<option value="${esc(o.value)}" ${pending.shop === o.value ? "selected" : ""}>${esc(o.label)}</option>`)
                .join("")}
            </select>
          </label>
          <label>Cantidad de envases recibidos
            <input id="quantity" type="number" min="1" max="5000" value="${pending.count}" required>
            <small>Ingresa un número entero mayor a cero.</small>
          </label>
          <label>Observaciones (opcional)<textarea id="reg-obs" placeholder="Ej. Lote llegó en dos cajas">${esc(pending.obs || "")}</textarea></label>
          <p class="field-error hidden" id="reg-error"></p>
          <div class="button-row"><button class="btn primary" type="submit">Registrar lote</button>${button("Cancelar", "reception", "outline")}</div>
        </form>
        <aside class="summary-column">
          <article class="card"><h2>Lotes de hoy</h2><p>Últimos ingresos a planta</p>
            <div class="mini-table">
              <div><span>Lote</span><span>Origen</span><span>Envases</span></div>
              ${recent3.map((l) => `<div><span>${esc(l.code)}</span><span>${esc(l.shop)}</span><span>${l.count}</span></div>`).join("")}
            </div>
          </article>
          <article class="success-panel inventory"><h3>Inventario general de la planta</h3><strong>${state.plant.inventoryTotal.toLocaleString("en-US")}</strong><p>envases · se actualizará al confirmar el registro.</p></article>
        </aside>
      </section>`;
  }

  function registeredView() {
    const lot = state.lastRegisteredLot;
    const hasShop = state.shops.items.some((s) => s.name === lot.shop);
    return `${pageHead("Recepción de lotes / Registro de lotes", "Lote registrado", "Quedó vinculado a la ficha del comercio en tiempo real.")}
      <div class="notice"><strong>${icon(ASSETS.checkDark)} Registro exitoso</strong><span>El lote ${esc(lot.code)} ingresó a planta con ${lot.count} envases.</span></div>
      <section class="form-layout">
        <article class="card"><h2>Resumen del lote</h2>${detailRows([
          ["Código del lote", esc(lot.code)],
          ["Comercio emisor", esc(lot.shop)],
          ["Envases recibidos", String(lot.count)],
          ["Estado", '<em class="badge green">En planta</em>'],
          ["Siguiente paso", "Higienización"],
        ])}
          <div class="button-row">
            <button class="btn primary" type="button" data-open-technical="${esc(lot.code)}">Higienizar este lote</button>
            <button class="btn outline" type="button" id="go-new-register">Registrar otro lote</button>
          </div>
        </article>
        <aside class="summary-column">
          <article class="success-panel inventory"><h3>Inventario general de la planta</h3><strong>${state.plant.inventoryTotal.toLocaleString("en-US")}</strong><p>envases · ${lot.prevInventory.toLocaleString("en-US")} + ${lot.count} recién registrados.</p></article>
          <article class="card"><h2>Ficha de ${esc(lot.shop)}</h2><p>${hasShop ? "El lote se sumó a su historial de retornos y avance de certificación." : "El lote quedó vinculado a la zona de acopio."}</p>
            <div class="stack-actions">
              ${
                hasShop
                  ? `<button class="btn outline wide" type="button" data-open-shop="${esc(lot.shop)}">Ver ficha del comercio</button>`
                  : button("Ver listado de recepción", "reception", "outline wide")
              }
            </div>
          </article>
        </aside>
      </section>`;
  }

  // ============================================================
  // 07 - 11 · HIGIENIZACIÓN Y DESPACHO (100% DINÁMICO)
  // ============================================================
  function hygieneView() {
    const inPlant = state.lots.filter((l) => l.status === "En planta");
    const washing = state.lots.filter((l) => l.status === "En lavado");
    const ready = state.lots.filter((l) => l.status === "Listo para despacho");

    return `${pageHead("Higienización", "Higienización de lotes", "Sigue cada lote desde su llegada hasta que queda listo para despacho. Haz clic en cualquier lote para avanzar su proceso.")}
      <section class="kanban">
        ${kanbanColumn(
          "En planta",
          inPlant,
          "technical",
          "Higienizar →",
          inPlant.length
            ? `<button class="btn primary wide" type="button" data-open-technical="${esc(inPlant[0].code)}">Higienizar lote</button>`
            : `<button class="btn outline wide" type="button" id="go-new-register">Registrar nuevo lote</button>`,
        )}
        ${kanbanColumn(
          "En lavado",
          washing,
          "technical",
          "Registrar control →",
          washing.length
            ? `<button class="btn outline wide" type="button" data-open-technical="${esc(washing[0].code)}">Completar control</button>`
            : "",
        )}
        ${kanbanColumn(
          "Listos para despacho",
          ready,
          "dispatch",
          "Despachar →",
          ready.length
            ? `<button class="btn outline wide" type="button" data-open-dispatch="${esc(ready[0].code)}">Programar despacho</button>`
            : "",
        )}
      </section>`;
  }

  function kanbanColumn(title, items, actionType, ctaLabel, footer = "") {
    const cards = items.length
      ? items
          .map(
            (l) => `<div class="lot-card clickable" ${actionType === "technical" ? `data-open-technical="${esc(l.code)}"` : `data-open-dispatch="${esc(l.code)}"`}>
              <strong>${esc(l.code)}</strong>
              <p>${esc(l.shop)} · ${l.count} envases</p>
              <div class="lot-card-meta">
                <span>${l.tag ? `<em>${esc(l.tag)}</em>` : ""}</span>
                <span class="lot-card-cta">${ctaLabel}</span>
              </div>
            </div>`,
          )
          .join("")
      : `<div class="kanban-empty">Sin lotes en esta etapa</div>`;
    return `<article class="kanban-column"><h2>${title}<span>${items.length}</span></h2>${cards}${footer}</article>`;
  }

  function cyclePanel(active, lotObj) {
    const lot = lotObj || state.lastApprovedLot;
    const steps = [
      ["Lote recibido", `${lot.code} · ${lot.count} envases`],
      ["Lavado y sanitización", "Temperatura y solución"],
      ["Inspección de inocuidad", "Control microbiológico"],
      ["Listo para despacho", "Sello digital de inocuidad"],
    ];
    return `<aside class="card cycle-panel" id="cycle-panel"><h2>Ciclo de higienización</h2>${steps
      .map(([title, sub], i) => `<div class="cycle-step ${i + 1 <= active ? "done" : ""}"><b>${i + 1}</b><span>${title}<small>${sub}</small></span></div>`)
      .join("")}</aside>`;
  }

  function technicalView() {
    const eligible = state.lots.filter((l) => l.status === "En planta" || l.status === "En lavado");
    if (!eligible.length) {
      return `${pageHead("Higienización / Registro técnico", "Higienización de lotes", "Registra el lavado y habilita los envases para volver a circular.")}
        <article class="card" style="margin-top:20px">
          <h2>No hay lotes pendientes de higienización</h2>
          <p style="margin-bottom:16px">Todos los lotes recibidos ya fueron aprobados o despachados.</p>
          <div class="button-row">
            <button class="btn primary" type="button" id="go-new-register">Registrar nuevo lote</button>
            ${button("Volver al tablero Kanban", "hygiene", "outline")}
          </div>
        </article>`;
    }
    const current = eligible.find((l) => l.code === state.selectedTechnicalLot) || eligible[0];
    state.selectedTechnicalLot = current.code;
    const draft = state.washDrafts[current.code] || {
      temp: 85,
      solution: "Amonio cuaternario · 200 ppm",
      control: "ok",
    };

    return `${pageHead("Higienización / Registro técnico", "Higienización de lotes", "Registra el lavado y habilita los envases para volver a circular.")}
      <section class="form-layout">
        <form class="card form-card" id="technical-form" novalidate><h2>Registro técnico del lavado</h2>
          <label>Lote a higienizar
            <select id="tech-lot-select">
              ${eligible
                .map(
                  (l) => `<option value="${esc(l.code)}" ${l.code === current.code ? "selected" : ""}>${esc(l.code)} · ${esc(l.shop)} · ${l.count} envases (${esc(l.status)})</option>`,
                )
                .join("")}
            </select>
          </label>
          <div class="two-columns">
            <label>Temperatura de lavado (°C)
              <input id="wash-temp" type="number" value="${draft.temp}" min="40" max="120" required>
              <small>Mínimo estandarizado: 80 °C.</small>
            </label>
            <label>Solución sanitizante
              <select id="wash-solution">
                ${["Amonio cuaternario · 200 ppm", "Ácido peracético · 150 ppm", "Hipoclorito grado alimentario · 100 ppm"]
                  .map((s) => `<option ${draft.solution === s ? "selected" : ""}>${s}</option>`)
                  .join("")}
              </select>
            </label>
          </div>
          <fieldset><legend>Control microbiológico</legend>
            <div class="radio-row">
              <label class="radio-option ${draft.control === "ok" ? "selected" : ""}"><input type="radio" name="control" value="ok" ${draft.control === "ok" ? "checked" : ""}> Conforme</label>
              <label class="radio-option ${draft.control === "no" ? "selected" : ""}"><input type="radio" name="control" value="no" ${draft.control === "no" ? "checked" : ""}> No conforme</label>
            </div>
          </fieldset>
          <div class="two-columns">
            <label>Operador responsable<input class="disabled" value="${esc(state.plant.manager)}" readonly></label>
            <label>Firma digital<span class="signature">${icon(ASSETS.signature, "", "Firma de Mateo Benavides")}</span></label>
          </div>
          <p class="field-error hidden" id="tech-error"></p>
          <div class="button-row">
            <button class="btn primary" type="submit">Aprobar inocuidad del lote</button>
            <button class="btn outline" type="button" id="save-wash-draft">Guardar borrador</button>
          </div>
        </form>
        ${cyclePanel(current.status === "En lavado" ? 3 : 2, current)}
      </section>`;
  }

  function approvedView() {
    const lot = state.lastApprovedLot;
    return `${pageHead("Higienización / Registro técnico", "Lote aprobado", "La inocuidad quedó registrada con sello digital.")}
      <div class="notice"><strong>${icon(ASSETS.checkDark)} Inocuidad aprobada</strong><span>Los ${lot.count} envases del lote ${esc(lot.code)} pasaron a “Disponible para despacho”.</span></div>
      <section class="form-layout">
        <article class="card seal-card"><h2>Sello digital de inocuidad</h2>
          <div class="seal-content">${icon(ASSETS.qr, "qr", "Código QR del sello de inocuidad")}
            <div>${detailRows([
              ["Sello", esc(lot.seal)],
              ["Lote", esc(lot.code)],
              ["Temperatura", esc(lot.temp)],
              ["Solución", esc(lot.solution.split("·")[0].trim())],
              ["Firmado por", `${esc(state.plant.manager)} · ${esc(lot.signedAt)}`],
            ])}</div>
          </div>
          <div class="button-row">
            <button class="btn primary" type="button" data-open-dispatch="${esc(lot.code)}">Programar despacho</button>
            <button class="btn outline" type="button" data-download-seal="${esc(lot.code)}">Descargar sello PDF</button>
            ${button("Higienizar otro lote", "hygiene", "outline")}
          </div>
        </article>
        ${cyclePanel(4, lot)}
      </section>`;
  }

  function dispatchView() {
    const readyLots = state.lots.filter((l) => l.status === "Listo para despacho");
    if (!readyLots.length) {
      return `${pageHead("Higienización / Despacho", "Programar despacho", "Devuelve envases limpios y sellados a los comercios.")}
        <article class="card" style="margin-top:20px">
          <h2>No hay lotes listos para despacho</h2>
          <p style="margin-bottom:16px">Aprueba la inocuidad de un lote en Higienización para habilitar su despacho.</p>
          ${button("Ir a Higienización", "hygiene")}
        </article>`;
    }

    // Keep valid selection
    let selectedCodes = (state.dispatchSelection.selectedCodes || []).filter((code) =>
      readyLots.some((l) => l.code === code),
    );
    if (!selectedCodes.length) selectedCodes = [readyLots[0].code];
    state.dispatchSelection.selectedCodes = selectedCodes;

    const selectedObjs = readyLots.filter((l) => selectedCodes.includes(l.code));
    const totalUnits = selectedObjs.reduce((sum, l) => sum + Number(l.count), 0);
    const destShort = state.dispatchSelection.shop.split("·")[0].trim();

    return `${pageHead("Higienización / Despacho", "Programar despacho", "Devuelve envases limpios y sellados a los comercios.")}
      <section class="form-layout">
        <form class="card form-card" id="dispatch-form"><h2>Datos del despacho</h2>
          <label>Comercio destino
            <select id="disp-shop">
              ${state.shops.items
                .map((s) => {
                  const val = `${s.name} · ${s.zone}`;
                  return `<option value="${esc(val)}" ${state.dispatchSelection.shop === val ? "selected" : ""}>${esc(val)}</option>`;
                })
                .join("")}
            </select>
          </label>
          <fieldset>
            <legend>Lotes con sello de inocuidad (selecciona uno o más)</legend>
            <div class="dispatch-lot-list">
              ${readyLots
                .map((l) => {
                  const checked = selectedCodes.includes(l.code);
                  return `<label class="lot-check-item ${checked ? "checked" : ""}">
                    <input type="checkbox" name="dispatch-lot" value="${esc(l.code)}" ${checked ? "checked" : ""}>
                    <span class="lot-check-copy">
                      <strong>${esc(l.code)} · ${l.count} envases</strong>
                      <small>${esc(l.seal || l.tag)} · Origen: ${esc(l.shop)}</small>
                    </span>
                  </label>`;
                })
                .join("")}
            </div>
          </fieldset>
          <div class="two-columns">
            <label>Fecha y hora de entrega
              <select id="disp-date">
                ${["09/10/2026 · 08:00", "09/10/2026 · 14:00", "10/10/2026 · 08:00"]
                  .map((d) => `<option ${state.dispatchSelection.date === d ? "selected" : ""}>${d}</option>`)
                  .join("")}
              </select>
            </label>
            <label>Ruta de reparto
              <select id="disp-route">
                ${["Ruta Sur 03", "Ruta Centro 01", "Ruta Costa 02"]
                  .map((r) => `<option ${state.dispatchSelection.route === r ? "selected" : ""}>${r}</option>`)
                  .join("")}
              </select>
            </label>
          </div>
          <p class="field-error hidden" id="disp-error"></p>
          <div class="button-row"><button class="btn primary" type="submit">Programar despacho</button>${button("Cancelar", "hygiene", "outline")}</div>
        </form>
        <aside class="success-panel summary-box" id="dispatch-summary">
          <h3>Resumen</h3>
          ${detailRows([
            ["Envases a despachar", String(totalUnits)],
            ["Lotes", String(selectedObjs.length)],
            ["Destino", esc(destShort)],
            ["Estado de los envases", "Limpio, listo para despacho"],
          ])}
        </aside>
      </section>`;
  }

  function dispatchedView() {
    const d = state.lastDispatch;
    const remaining = getReadyContainersCount();
    const step = d.step || 1;
    return `${pageHead("Higienización / Despacho", "Despacho programado", "Los envases salen con trazabilidad completa.")}
      <div class="notice"><strong>${icon(ASSETS.checkDark)} Despacho programado</strong><span>Los ${d.totalCount} envases de ${esc(d.codes.join(", "))} saldrán hacia ${esc(d.shop)} el ${esc(d.date.replace("·", "a las"))}.</span></div>
      <section class="form-layout">
        <article class="card">
          <div class="card-header-row">
            <h2>Seguimiento del despacho</h2>
            <span class="badge ${step === 3 ? "green" : step === 2 ? "yellow" : "neutral"}">${step === 3 ? "Entregado" : step === 2 ? "En ruta" : "Programado"}</span>
          </div>
          <div class="cycle-step done"><b>1</b><span>Despacho programado<small>${esc(d.createdAt)}</small></span></div>
          <div class="cycle-step ${step >= 2 ? "done" : ""}"><b>2</b><span>En ruta<small>${esc(d.date)} · ${esc(d.route)}</small></span></div>
          <div class="cycle-step ${step >= 3 ? "done" : ""}"><b>3</b><span>Entregado al comercio<small>${step >= 3 ? `Recibido por ${esc(d.shop)} · ${nowTime()} h` : "Pendiente"}</small></span></div>
          <div class="button-row">
            ${
              step === 1
                ? `<button class="btn primary" type="button" id="advance-dispatch-step">Marcar en ruta</button>`
                : step === 2
                  ? `<button class="btn primary" type="button" id="advance-dispatch-step">Confirmar entrega al comercio</button>`
                  : button("Volver al tablero", "dashboard")
            }
            ${step < 3 ? button("Volver al tablero", "dashboard", "outline") : ""}
            ${button("Programar otro despacho", "dispatch", "outline")}
          </div>
        </article>
        <aside class="summary-column">
          <article class="success-panel inventory">
            <h3>Inventario de planta</h3>
            <strong>${remaining.toLocaleString("en-US")}</strong>
            <p>listos para despacho tras esta salida.</p>
          </article>
        </aside>
      </section>`;
  }

  // ============================================================
  // 12 - 15 · CALIDAD Y MERMAS
  // ============================================================
  function renderStackedChart(bars, maxScale, showThreshold = false) {
    return `
      <div class="chart-legend">
        <span class="legend-item"><i class="legend-dot" style="background:var(--chart-organic)"></i>Materia orgánica</span>
        <span class="legend-item"><i class="legend-dot" style="background:var(--chart-grease)"></i>Grasa</span>
        <span class="legend-item"><i class="legend-dot" style="background:var(--chart-damage)"></i>Daño físico</span>
      </div>
      <div class="stacked-chart">
        ${showThreshold ? `<div class="threshold-line" style="bottom:${(15 / maxScale) * 100}%"><span>Umbral 15%</span></div>` : ""}
        ${bars
          .map((b) => {
            const hPct = Math.min(100, (b.total / maxScale) * 100);
            const oPct = (b.organic / b.total) * 100;
            const gPct = (b.grease / b.total) * 100;
            const dPct = Math.max(0, 100 - oPct - gPct);
            return `<div class="stacked-col">
              <div class="chart-tooltip">
                <strong>${esc(b.lot ? `Lote ${b.lot}` : b.label)} · ${b.total}%</strong><br>
                Orgánica: ${b.organic}% · Grasa: ${b.grease}% · Daño: ${b.damage}%
              </div>
              <span class="stacked-val">${b.total}%</span>
              <div class="stacked-bar" style="height:${hPct}%">
                <span class="seg-organic" style="height:${oPct}%"></span>
                <span class="seg-grease" style="height:${gPct}%"></span>
                <span class="seg-damage" style="height:${dPct}%"></span>
              </div>
            </div>`;
          })
          .join("")}
      </div>
      <div class="stacked-labels">${bars.map((b) => `<span>${esc(b.lot || b.label)}</span>`).join("")}</div>`;
  }

  function qualityView() {
    const periodData = state.quality.byPeriod[state.quality.period] || state.quality.byPeriod["Octubre 2026"];
    const selected = state.quality.selectedShop;
    const shopObj = periodData.shops.find((s) => s.name === selected);
    const alertCount = periodData.shops.filter((s) => s.merma > 15).length;

    const filterBar = `
      <div class="toolbar">
        <div class="toolbar-actions">
          <select id="quality-period" aria-label="Periodo">
            ${Object.keys(state.quality.byPeriod)
              .map((p) => `<option ${state.quality.period === p ? "selected" : ""}>${p}</option>`)
              .join("")}
          </select>
          <select id="quality-shop" aria-label="Comercio">
            <option value="Todos los comercios" ${selected === "Todos los comercios" ? "selected" : ""}>Todos los comercios</option>
            ${periodData.shops
              .map((s) => `<option value="${esc(s.name)}" ${selected === s.name ? "selected" : ""}>${esc(s.name)}</option>`)
              .join("")}
          </select>
        </div>
        ${
          !shopObj
            ? `<div class="toolbar-actions">
                <button class="btn outline" type="button" id="export-quality-pdf">Exportar PDF</button>
                <button class="btn outline" type="button" id="export-quality-excel">Exportar Excel</button>
              </div>`
            : `<button class="btn outline" type="button" id="quality-reset-shop">Ver todos los comercios</button>`
        }
      </div>`;

    if (shopObj) {
      const overThreshold = shopObj.merma > 15;
      return `${pageHead("Calidad y mermas", "Calidad y mermas", `Detecta puntos críticos de suciedad por lote y por comercio · ${esc(state.quality.period)}`)}
        ${
          overThreshold
            ? `<div class="notice warning">
                <strong>⚠ ${esc(shopObj.name)} superó el 15% de merma</strong>
                <span>Registró ${shopObj.merma.toFixed(1)}% al cierre de semana. Se envió una notificación preventiva al comercio hoy a las 14:35.</span>
              </div>`
            : ""
        }
        ${filterBar}
        <section class="form-layout">
          <article class="card">
            <h2>Merma semanal del comercio (%)</h2>
            ${renderStackedChart(shopObj.weekly, 22, true)}
          </article>
          <aside class="summary-column">
            <article class="card">
              <h2>Causas principales</h2>
              ${detailRows([
                ["Materia orgánica", `${shopObj.causes.organic}%`],
                ["Grasa", `${shopObj.causes.grease}%`],
                ["Daño físico", `${shopObj.causes.damage}%`],
              ])}
            </article>
            <article class="success-panel">
              <h3>Medida sugerida</h3>
              <p>${esc(shopObj.suggestion)}</p>
              <div class="stack-actions">
                <button class="btn primary wide" type="button" data-contact-shop="${esc(shopObj.name)}">Contactar al comercio</button>
              </div>
            </article>
          </aside>
        </section>`;
    }

    return `${pageHead("Calidad y mermas", "Calidad y mermas", `Detecta puntos críticos de suciedad por lote y por comercio · ${esc(state.quality.period)}`)}
      ${filterBar}
      <section class="metric-grid">
        <article class="metric"><div><span>Merma del periodo</span></div><strong>${esc(periodData.mermaPeriod)}</strong><small>Sobre ${periodData.lotsAnalyzed} lotes analizados</small></article>
        <article class="metric"><div><span>Lotes con contaminación</span></div><strong>${periodData.contaminatedLots}</strong><small>Orgánica, grasa o daño físico</small></article>
        <article class="metric warn-tinted"><div><span>Comercios en alerta</span><span>⚠</span></div><strong>${alertCount}</strong><small>Superan el 15% mensual</small></article>
      </section>
      <section class="form-layout">
        <article class="card">
          <h2>Merma por lote y tipo de contaminación (%)</h2>
          ${renderStackedChart(periodData.lotBars, 14, false)}
        </article>
        <article class="card">
          <h2>Merma por comercio</h2>
          <div class="merma-shop-row head"><span>Comercio emisor</span><span>Merma</span><span>Estado</span></div>
          ${periodData.shops
            .map(
              (s) => `<div class="merma-shop-row clickable" data-select-quality-shop="${esc(s.name)}">
                <strong>${esc(s.name)}</strong>
                <span>${s.merma.toFixed(1)}%</span>
                <span><em class="badge ${s.tone}">${esc(s.status)}</em></span>
              </div>`,
            )
            .join("")}
        </article>
      </section>`;
  }

  function qualityContactView() {
    const periodData = state.quality.byPeriod[state.quality.period] || state.quality.byPeriod["Octubre 2026"];
    const shop = periodData.shops.find((s) => s.name === state.quality.contactShop) || periodData.shops[0];
    return `${pageHead(`Calidad y mermas / ${esc(shop.name)}`, "Contactar al comercio", "Envía recomendaciones para reducir la merma.")}
      <section class="form-layout">
        <form class="card form-card" id="quality-contact-form">
          <h2>Mensaje</h2>
          <label>Para<input id="qc-email" type="email" value="${esc(shop.email)}" required></label>
          <label>Asunto<input id="qc-subject" value="Recomendaciones para reducir la merma de tus lotes" required></label>
          <label>Mensaje<textarea id="qc-body" rows="4" required>Hola, en ${state.quality.period.toLowerCase()} tus lotes llegaron con ${shop.merma.toFixed(1)}% de merma, principalmente por materia orgánica (${shop.causes.organic}%). ${shop.suggestion}</textarea></label>
          <label class="check-inline"><input id="qc-attach" type="checkbox" checked><span>Adjuntar reporte de calidad de ${esc(state.quality.period.toLowerCase())} (PDF)</span></label>
          <div class="button-row">
            <button class="btn primary" type="submit">Enviar recomendación</button>
            ${button("Cancelar", "quality", "outline")}
          </div>
        </form>
        <aside class="summary-column">
          <article class="success-panel warn-panel">
            <h3>Merma de ${esc(shop.name)}</h3>
            <strong class="big-percent">${shop.merma.toFixed(1)}%</strong>
            ${detailRows([
              ["Materia orgánica", `${shop.causes.organic}%`],
              ["Grasa", `${shop.causes.grease}%`],
              ["Daño físico", `${shop.causes.damage}%`],
            ])}
          </article>
        </aside>
      </section>`;
  }

  function qualitySentView() {
    const shopName = state.quality.contactShop;
    const sent = state.quality.lastSent;
    return `${pageHead(`Calidad y mermas / ${esc(shopName)}`, "Recomendación enviada", "Haremos seguimiento a la merma de las próximas semanas.")}
      <div class="notice"><strong>${icon(ASSETS.checkDark)} Mensaje enviado</strong><span>${esc(shopName)} recibió tus recomendaciones${sent.attachment !== "Sin adjunto" ? " y el reporte de calidad en PDF" : ""}.</span></div>
      <article class="card" style="margin-top:20px">
        ${detailRows([
          ["Enviado a", esc(sent.to)],
          ["Asunto", esc(sent.subject || "Recomendaciones para reducir la merma")],
          ["Fecha", esc(sent.date)],
          ["Adjunto", esc(sent.attachment)],
        ])}
        <div class="button-row">
          ${button("Volver a Calidad y mermas", "quality")}
          ${sent.attachment !== "Sin adjunto" ? `<button class="btn outline" type="button" id="export-quality-pdf">Descargar PDF enviado</button>` : ""}
        </div>
      </article>`;
  }

  // ============================================================
  // 16 - 21 · TRAZABILIDAD DEL ENVASE
  // ============================================================
  function traceView() {
    const recents = Object.values(state.trace.containers);
    const notFound = state.trace.notFoundQuery;
    return `${pageHead("Trazabilidad", "Trazabilidad del envase", "Consulta el ciclo de vida completo con el ID único o el código QR.")}
      <section class="form-layout">
        <div class="summary-column">
          <form class="card form-card" id="trace-search-form">
            <div class="trace-input-row">
              <label class="search-field" style="margin-top:0">
                <input id="trace-query" value="${esc(notFound || state.trace.selectedId)}" placeholder="Ejemplo: ENV-2026-089" list="container-ids" required>
                ${icon(ASSETS.search)}
              </label>
              <datalist id="container-ids">
                ${recents.map((c) => `<option value="${esc(c.id)}">${esc(c.location)} · ${esc(c.status)}</option>`).join("")}
              </datalist>
              <button class="btn primary" type="submit">Consultar historial</button>
              <button class="btn outline" type="button" data-route="trace-scan">${icon(ASSETS.scan)} Escanear QR</button>
            </div>
            <small style="display:block;margin-top:10px">Ejemplo: ENV-2026-089 · Prueba también ENV-2026-114 (alerta de desgaste) o ENV-2025-731 (retirado)</small>
            ${
              notFound
                ? `<div class="trace-not-found">
                    <span>No encontramos el envase <strong>${esc(notFound)}</strong> en el registro de ${esc(state.plant.name)}. Selecciona un ID registrado:</span>
                    <div class="quick-chips">
                      ${recents.map((c) => `<button class="chip-btn" type="button" data-open-container="${esc(c.id)}">${esc(c.id)}</button>`).join("")}
                    </div>
                  </div>`
                : ""
            }
          </form>

          <article class="card">
            <h2>Consultas recientes</h2>
            <div class="table-scroll">
              <div class="recent-table">
                <div class="recent-row head"><span>Envase</span><span>Ubicación</span><span>Estado</span></div>
                ${recents
                  .map(
                    (c) => `<div class="recent-row clickable" data-open-container="${esc(c.id)}">
                      <strong>${esc(c.id)}</strong>
                      <span>${esc(c.location)}</span>
                      <span><em class="badge ${c.tone}">${esc(c.status)}</em></span>
                    </div>`,
                  )
                  .join("")}
              </div>
            </div>
          </article>
        </div>

        <aside class="success-panel">
          <h3>¿Qué verás?</h3>
          <ul class="bullet-list">
            <li>Préstamos, devoluciones y lavados</li>
            <li>Ubicación actual del envase</li>
            <li>Rotaciones acumuladas y vida útil restante</li>
          </ul>
        </aside>
      </section>`;
  }

  function traceScanView() {
    const id = state.trace.scanPool[state.trace.scanIndex % state.trace.scanPool.length];
    const c = state.trace.containers[id] || state.trace.containers["ENV-2026-089"];
    return `${pageHead("Trazabilidad / Escanear", "Escanear envase", "Lee el QR grabado en el envase para consultar su historial.")}
      <section class="split scan-layout">
        <div class="scanner" id="env-scanner-box">
          <div class="scanner-stage">
            <img src="${ASSETS.scanner}" alt="Marco de escaneo QR">
            <span class="scanner-beam"></span>
          </div>
          <span class="scanner-status" id="env-scanner-status">Apunta al código QR del envase</span>
        </div>
        <div>
          <article class="success-panel" id="env-detected-card">
            <h3>${icon(ASSETS.checkDark)} Envase detectado</h3>
            ${detailRows([
              ["ID único", esc(c.id)],
              ["Ubicación actual", esc(c.location)],
              ["Rotaciones", `${c.rotations} / ${c.maxRotations}`],
              ["Estado", `<em class="badge ${c.tone}">${esc(c.status)}</em>`],
            ])}
          </article>
          <div class="stack-actions">
            <button class="btn primary wide" type="button" data-open-container="${esc(c.id)}">Consultar historial</button>
            <button class="btn outline wide" type="button" id="rescan-env-btn">Escanear de nuevo</button>
          </div>
        </div>
      </section>`;
  }

  function traceDetailView() {
    const c = state.trace.containers[state.trace.selectedId] || state.trace.containers["ENV-2026-089"];

    if (c.status === "Retirado") {
      return `${pageHead(`Trazabilidad / ${esc(c.id)}`, esc(c.id), "Historial completo desde su fabricación.", "Retirado / Reciclado final", "neutral")}
        <div class="notice">
          <strong>${icon(ASSETS.checkDark)} Envase retirado</strong>
          <span>${esc(c.id)} salió de circulación por ${esc(c.retireReason || "vida útil cumplida")} y pasó a reciclaje final.</span>
        </div>
        <section class="metric-grid">
          <article class="metric"><div><span>Estado</span></div><strong class="metric-text">Retirado</strong><small>Reciclado final</small></article>
          <article class="metric"><div><span>Rotaciones totales</span></div><strong>${c.rotations}</strong><small>Vida útil estimada: ${c.maxRotations} usos</small></article>
          <article class="metric tinted"><div><span>Fecha de retiro</span></div><strong class="metric-text">${esc(c.retireDate || "08/10/2026")}</strong><small>${esc(c.retireTime || "14:44 h")} · ${esc(state.plant.manager)}</small></article>
        </section>
        <div class="button-row" style="margin-top:24px">
          ${button("Consultar otro envase", "trace")}
          ${button("Ver historial completo", "trace-history", "outline")}
        </div>`;
    }

    if (c.status === "Alerta de desgaste") {
      const remaining = Math.max(0, c.maxRotations - c.rotations);
      return `${pageHead(`Trazabilidad / ${esc(c.id)}`, esc(c.id), "Historial completo desde su fabricación.", "Alerta de desgaste", "yellow")}
        <div class="notice warning">
          <strong>⚠ Alerta de desgaste</strong>
          <span>Llegó a ${c.rotations} usos de ${c.maxRotations} estimados (${Math.round((c.rotations / c.maxRotations) * 100)}%). Quedó marcado para inspección en el siguiente ciclo de lavado.</span>
        </div>
        <section class="metric-grid">
          <article class="metric"><div><span>Ubicación actual</span></div><strong class="metric-text">${esc(c.location)}</strong><small>${esc(c.locationSub)}</small></article>
          <article class="metric warn-tinted"><div><span>Rotaciones acumuladas</span></div><strong>${c.rotations}/${c.maxRotations}</strong><small>Quedan ${remaining} usos estimados</small></article>
          <article class="metric"><div><span>Próxima acción</span></div><strong class="metric-text">Inspección</strong><small>En el siguiente lavado</small></article>
        </section>
        <article class="retire-banner">
          <div>
            <h3>¿El envase cumplió su ciclo o tiene daño irreparable?</h3>
            <p>Puedes cambiar su estado para sacarlo de circulación.</p>
          </div>
          <button class="btn outline" type="button" id="open-retire-modal">Retirar envase</button>
        </article>
        <article class="card timeline-card">
          <div class="card-header-row">
            <h2>Cronología reciente</h2>
            ${button("Ver historial completo", "trace-history", "outline sm")}
          </div>
          ${c.timeline
            .map((t) => `<div class="timeline-item ${t.done ? "done" : ""}"><i></i><div><strong>${esc(t.title)}</strong><span>${esc(t.date)}</span></div></div>`)
            .join("")}
        </article>`;
    }

    const pct = Math.round((c.rotations / c.maxRotations) * 100);
    return `${pageHead(`Trazabilidad / ${esc(c.id)}`, esc(c.id), "Historial completo desde su fabricación.", esc(c.status), c.tone)}
      <section class="metric-grid">
        <article class="metric"><div><span>Ubicación actual</span></div><strong class="metric-text">${esc(c.location)}</strong><small>${esc(c.locationSub)}</small></article>
        <article class="metric"><div><span>Rotaciones acumuladas</span></div><strong>${c.rotations}/${c.maxRotations}</strong><small>${pct}% de su vida útil estimada</small></article>
        <article class="metric tinted"><div><span>Comercios por los que transitó</span></div><strong>${c.shopsCount}</strong><small>Desde su fabricación el ${esc(c.manufactured)}</small></article>
      </section>
      <article class="card timeline-card">
        <div class="card-header-row">
          <h2>Cronología de uso</h2>
          ${button("Ver historial completo", "trace-history", "outline sm")}
        </div>
        ${c.timeline
          .map(
            (t) => `<div class="timeline-item ${t.done ? "done" : ""}"><i></i><div><strong>${esc(t.title)}</strong><span>${esc(t.date)}</span></div></div>`,
          )
          .join("")}
      </article>`;
  }

  function traceHistoryView() {
    const c = state.trace.containers[state.trace.selectedId] || state.trace.containers["ENV-2026-089"];
    const filter = state.trace.historyFilter;
    const filters = ["Todos", "Préstamos", "Devoluciones", "Lavados"];
    const allRows = filter === "Todos" ? c.history : c.history.filter((h) => h.category === filter);
    const pageSize = 7;
    const totalPages = Math.max(1, Math.ceil(allRows.length / pageSize));
    state.trace.historyPage = Math.min(totalPages, Math.max(1, state.trace.historyPage));
    const start = (state.trace.historyPage - 1) * pageSize;
    const pageRows = allRows.slice(start, start + pageSize);

    return `${pageHead(`Trazabilidad / ${esc(c.id)} / Historial`, "Historial completo", `${c.rotations} rotaciones registradas desde el ${esc(c.manufactured)}.`, esc(c.status), c.tone)}
      <div class="toolbar">
        <div class="pill-row">
          ${filters
            .map((f) => `<button class="pill ${filter === f ? "active" : ""}" type="button" data-history-filter="${f}">${f}</button>`)
            .join("")}
        </div>
        <div class="toolbar-actions">
          ${button("Volver al detalle", "trace-detail", "outline")}
          <button class="btn primary" type="button" id="export-trace-csv">Exportar historial</button>
        </div>
      </div>
      <section class="table-card">
        <div class="history-table">
          <div class="history-row head"><span>Fecha</span><span>Evento</span><span>Lugar</span><span>Lote</span></div>
          ${pageRows
            .map(
              (r) => `<div class="history-row"><span>${esc(r.date)}</span><strong>${esc(r.event)}</strong><span>${esc(r.place)}</span><span>${esc(r.lot)}</span></div>`,
            )
            .join("")}
        </div>
        <div class="table-footer">
          <span>Mostrando ${start + 1}–${Math.min(allRows.length, start + pageSize)} de ${allRows.length} registros · Página ${state.trace.historyPage} de ${totalPages}</span>
          <div class="pagination">
            <button class="btn outline sm" type="button" data-history-page="prev" ${state.trace.historyPage <= 1 ? "disabled" : ""}>Anterior</button>
            <button class="btn outline sm" type="button" data-history-page="next" ${state.trace.historyPage >= totalPages ? "disabled" : ""}>Siguiente</button>
          </div>
        </div>
      </section>`;
  }

  // ============================================================
  // 22 - 24 · CERTIFICADOS DE IMPACTO AMBIENTAL
  // ============================================================
  function getPeriodCerts() {
    return state.certificates.byPeriod[state.certificates.period] || state.certificates.byPeriod["Octubre 2026"];
  }

  function certificatesView() {
    const items = getPeriodCerts();
    const readyCount = items.filter((c) => c.returned >= 100 && !c.issued).length;
    const octIssued = state.certificates.byPeriod["Octubre 2026"].filter((c) => c.issued).length;
    const issuedTotalYear = state.certificates.issuedYearBase + octIssued;
    const totalPlasticKg = items.reduce((sum, c) => sum + (c.returned * 25) / 1000, 0).toFixed(1);

    return `${pageHead("Certificados", "Certificados de impacto ambiental", "Acredita el plástico de un solo uso evitado por cada comercio afiliado.")}
      <section class="metric-grid">
        <article class="metric"><div><span>Certificados emitidos</span></div><strong>${issuedTotalYear}</strong><small>En lo que va del año</small></article>
        <article class="metric"><div><span>Listos para emitir</span></div><strong>${readyCount}</strong><small>Superan los 100 envases</small></article>
        <article class="metric tinted"><div><span>Plástico evitado</span></div><strong>${totalPlasticKg} kg</strong><small>${esc(state.certificates.period)}</small></article>
      </section>
      <section class="table-card">
        <div class="card-header-row">
          <select id="cert-period" aria-label="Periodo" style="width:auto;min-width:190px">
            ${Object.keys(state.certificates.byPeriod)
              .map((p) => `<option ${state.certificates.period === p ? "selected" : ""}>${p}</option>`)
              .join("")}
          </select>
          <span class="card-header-note">Mínimo para certificar: 100 envases retornados · Estimado de 25 g de plástico por envase</span>
        </div>
        <div class="cert-table">
          <div class="cert-row head"><span>Comercio</span><span>Envases retornados</span><span>Plástico evitado</span><span>Estado</span><span>Acción</span></div>
          ${items
            .map((c) => {
              const ready = c.returned >= 100;
              return `<div class="cert-row">
                <strong>${esc(c.shop)}</strong>
                <span>${c.returned}</span>
                <span>${plasticFromContainers(c.returned)}</span>
                <span><em class="badge ${c.tone}">${esc(c.status)}</em></span>
                <span>${
                  c.issued
                    ? `<button class="btn outline sm" type="button" data-download-cert="${esc(c.shop)}">Ver PDF</button>`
                    : `<button class="btn primary sm" type="button" ${ready ? `data-preview-cert="${esc(c.shop)}"` : "disabled"}>Emitir certificado</button>`
                }</span>
              </div>`;
            })
            .join("")}
        </div>
      </section>`;
  }

  function certDocumentCard(cert, verified = false) {
    return `
      <article class="cert-doc">
        <div class="cert-doc-head">
          <div class="brand"><span class="brand-mark">${icon(ASSETS.logo)}</span><strong>Refill &amp; Go</strong></div>
          <span class="badge ${verified ? "green" : "neutral"}">${verified ? "Verificado" : "Vista previa"}</span>
        </div>
        <div class="cert-doc-title">
          <h2>Certificado de impacto ambiental</h2>
          <small>N.º ${esc(cert.code || "CIA-2026-0187")} · ${esc(state.certificates.period)}</small>
        </div>
        <div class="cert-doc-body">
          <span>Se acredita que</span>
          <h3>${esc(cert.shop)}</h3>
          <div class="cert-metrics">
            <div class="cert-metric-box"><strong>${cert.returned}</strong><span>envases retornados</span></div>
            <div class="cert-metric-box"><strong>${plasticFromContainers(cert.returned)}</strong><span>de plástico de un solo uso evitado</span></div>
          </div>
        </div>
        <div class="cert-doc-foot">
          <div>Emitido el ${esc(cert.issuedDate || "8 de octubre de 2026")}<br>por ${esc(state.plant.name)} · ${esc(state.plant.manager)}</div>
          ${icon(ASSETS.qr, "qr", "Código QR de verificación")}
        </div>
      </article>`;
  }

  function certPreviewView() {
    const items = getPeriodCerts();
    const cert = items.find((c) => c.shop === state.certificates.selectedShop) || items[0];
    return `${pageHead(`Certificados / ${esc(cert.shop)}`, "Emitir certificado", "Revisa los datos antes de generar el documento.")}
      <section class="form-layout">
        ${certDocumentCard(cert, false)}
        <aside class="card">
          <h2>Validación</h2>
          <ul class="check-list">
            <li>Cumple el mínimo de 100 envases (${cert.returned} retornados en ${esc(state.certificates.period.toLowerCase())})</li>
            <li>Sello de verificación QR incluido</li>
            <li>Se enviará el PDF a <strong>${esc(cert.email)}</strong></li>
          </ul>
          <div class="stack-actions">
            <button class="btn primary wide" type="button" id="confirm-issue-cert">Emitir y enviar certificado</button>
            ${button("Cancelar", "certificates", "outline wide")}
          </div>
        </aside>
      </section>`;
  }

  function certIssuedView() {
    const items = getPeriodCerts();
    const cert = items.find((c) => c.shop === state.certificates.selectedShop) || items[0];
    const nextReady = items.find((c) => c.returned >= 100 && !c.issued && c.shop !== cert.shop);
    return `${pageHead(`Certificados / ${esc(cert.shop)}`, "Certificado emitido", "El comercio ya puede verificarlo con su código QR.")}
      <div class="notice"><strong>${icon(ASSETS.checkDark)} Certificado ${esc(cert.code)} emitido</strong><span>El PDF se envió al correo corporativo de ${esc(cert.shop)}.</span></div>
      <section class="form-layout">
        ${certDocumentCard(cert, true)}
        <aside class="card">
          <h2>Siguientes acciones</h2>
          <p style="margin-bottom:14px">Enviado a <strong>${esc(cert.email)}</strong></p>
          <div class="stack-actions">
            <button class="btn primary wide" type="button" data-download-cert="${esc(cert.shop)}">Descargar PDF</button>
            ${nextReady ? `<button class="btn outline wide" type="button" data-preview-cert="${esc(nextReady.shop)}">Emitir para ${esc(nextReady.shop)}</button>` : ""}
            ${button("Volver a certificados", "certificates", "outline wide")}
          </div>
        </aside>
      </section>`;
  }

  // ============================================================
  // 25 - 26 · COMERCIOS AFILIADOS
  // ============================================================
  function shopsView() {
    const q = state.shops.search.trim().toLowerCase();
    const filtered = state.shops.items.filter((s) => !q || `${s.name} ${s.zone} ${s.certStatus}`.toLowerCase().includes(q));
    const totalCirculating = 2558 + state.shops.items.reduce((acc, s) => acc + s.containers, 0);

    return `${pageHead("Comercios", "Comercios afiliados", "Retorno, merma y certificación de cada comercio de la red.")}
      <section class="metric-grid">
        <article class="metric"><div><span>Comercios afiliados</span></div><strong>24</strong><small>En 6 distritos de Lima</small></article>
        <article class="metric"><div><span>Tasa de retorno promedio</span></div><strong>91%</strong><small>Octubre 2026</small></article>
        <article class="metric tinted"><div><span>Envases en circulación</span></div><strong>${totalCirculating.toLocaleString("en-US")}</strong><small>Entre comercios y clientes</small></article>
      </section>
      <div class="toolbar">
        <label class="search-field"><input id="shop-search" value="${esc(state.shops.search)}" placeholder="Buscar comercio o zona">${icon(ASSETS.search)}</label>
      </div>
      <section class="table-card">
        <div class="shop-table">
          <div class="shop-row head"><span>Comercio</span><span>Zona</span><span>Envases</span><span>Retorno</span><span>Merma</span><span>Certificado</span></div>
          <div id="shop-rows">${shopTableRows(filtered)}</div>
        </div>
      </section>`;
  }

  function shopTableRows(items) {
    if (!items.length) {
      return `<div class="shop-row"><span style="grid-column:1/-1;color:var(--muted)">No se encontraron comercios con ese filtro.</span></div>`;
    }
    return items
      .map(
        (s) => `<div class="shop-row clickable" data-open-shop="${esc(s.name)}">
          <strong>${esc(s.name)}</strong>
          <span>${esc(s.zone)}</span>
          <span>${s.containers}</span>
          <span>${esc(s.returnRate)}</span>
          <span style="color:${s.mermaOk ? "inherit" : "var(--danger-ink)"};font-family:${s.mermaOk ? "inherit" : '"Inter:Semi Bold",Arial,sans-serif'}">${esc(s.merma)}</span>
          <span><em class="badge ${s.certTone}">${esc(s.certStatus)}</em></span>
        </div>`,
      )
      .join("");
  }

  function shopDetailView() {
    const s = state.shops.items.find((item) => item.name === state.shops.selectedShop) || state.shops.items[0];
    const certObj = state.certificates.byPeriod["Octubre 2026"].find((c) => c.shop === s.name);
    const certIssued = certObj?.issued;
    const certReady = s.returnedMonth >= 100;

    return `${pageHead(`Comercios / ${esc(s.name)}`, esc(s.name), `${esc(s.zone)} · ${esc(s.address)} · Afiliado desde ${esc(s.since)}`, "Comercio activo", "green")}
      <section class="metric-grid">
        <article class="metric"><div><span>Envases retornados</span></div><strong>${s.returnedMonth}</strong><small>Octubre 2026</small></article>
        <article class="metric"><div><span>Tasa de retorno</span></div><strong>${esc(s.returnRate)}</strong><small>Sobre los envases entregados</small></article>
        <article class="metric ${s.mermaOk ? "tinted" : "warn-tinted"}"><div><span>Merma</span></div><strong>${esc(s.merma)}</strong><small>${s.mermaOk ? "Dentro del límite del 15%" : "Supera el límite del 15%"}</small></article>
      </section>
      <section class="form-layout">
        <article class="card">
          <h2>Lotes vinculados</h2>
          <div class="table-scroll">
            <div class="shop-lots-table">
              <div class="shop-lots-row head"><span>Lote</span><span>Fecha</span><span>Envases</span><span>Estado</span></div>
              ${s.lots
                .map(
                  (l) => `<div class="shop-lots-row"><strong>${esc(l.code)}</strong><span>${esc(l.date)}</span><span>${l.count}</span><span><em class="badge ${l.tone}">${esc(l.status)}</em></span></div>`,
                )
                .join("")}
            </div>
          </div>
        </article>
        <aside class="summary-column">
          <article class="success-panel">
            <h3>Certificado de octubre</h3>
            <p>${
              certIssued
                ? `Certificado ${esc(certObj.code)} ya fue emitido y enviado al comercio.`
                : certReady
                  ? "Cumple el mínimo de 100 envases retornados."
                  : `Lleva ${s.returnedMonth} de 100 envases mínimos.`
            }</p>
            <div class="stack-actions">
              ${
                certIssued
                  ? `<button class="btn outline wide" type="button" data-download-cert="${esc(s.name)}">Descargar certificado PDF</button>`
                  : `<button class="btn primary wide" type="button" ${certReady ? `data-preview-cert="${esc(s.name)}"` : "disabled"}>Emitir certificado</button>`
              }
            </div>
          </article>
          <article class="card">
            <h2>Contacto</h2>
            ${detailRows([
              ["Correo", `<a class="contact-link" href="mailto:${esc(s.email)}">${esc(s.email)}</a>`],
              ["Teléfono", `<a class="contact-link" href="tel:${esc(s.phone.replaceAll(" ", ""))}">${esc(s.phone)}</a>`],
            ])}
          </article>
        </aside>
      </section>`;
  }

  // ============================================================
  // 27 - 28 · REPORTES MUNICIPALES
  // ============================================================
  function getMunicipalDataset(district, range) {
    const key = `${district}|${range}`;
    return (
      state.reports.datasets[key] ||
      state.reports.datasets[`${district}|Trimestral jul-sep 2026`] ||
      state.reports.datasets["Miraflores|Trimestral jul-sep 2026"]
    );
  }

  function reportsView() {
    return `${pageHead("Reportes", "Reportes municipales", "Comparte datos transparentes con las autoridades del distrito.")}
      ${
        state.reports.scheduledNotice
          ? `<div class="notice"><strong>${icon(ASSETS.checkDark)} Envío programado</strong><span>${esc(state.reports.scheduledText)}</span></div>`
          : ""
      }
      <section class="form-layout">
        <form class="card form-card" id="municipal-report-form">
          <h2>Generar informe municipal</h2>
          <label>Distrito
            <select id="rep-district">
              ${["Miraflores", "San Isidro", "Barranco", "Surquillo"]
                .map((d) => `<option ${state.reports.district === d ? "selected" : ""}>${d}</option>`)
                .join("")}
            </select>
          </label>
          <label>Rango
            <select id="rep-range">
              <option ${state.reports.range === "Trimestral jul-sep 2026" ? "selected" : ""}>Trimestral jul-sep 2026</option>
              <option ${state.reports.range === "Trimestral abr-jun 2026" ? "selected" : ""}>Trimestral abr-jun 2026</option>
            </select>
          </label>
          <label>Plan de metas
            <input class="disabled" value="${esc(state.reports.plan)}" readonly>
          </label>
          <div class="button-row">
            <button class="btn primary wide" type="submit">Generar informe municipal</button>
          </div>
        </form>

        <aside class="summary-column">
          <article class="card">
            <h2>Envíos automáticos</h2>
            <div class="table-scroll">
              <div class="auto-send-table">
                <div class="auto-send-row head"><span>Destinatario</span><span>Frecuencia</span><span>Estado</span></div>
                ${state.reports.autoSends
                  .map(
                    (a) => `<div class="auto-send-row">
                      <strong>${esc(a.recipient)}</strong>
                      <span>${esc(a.freq)}</span>
                      <button class="auto-send-toggle" type="button" data-toggle-autosend="${esc(a.id)}" title="Clic para pausar o activar">
                        <em class="badge ${a.tone}">${esc(a.status)}</em>
                      </button>
                    </div>`,
                  )
                  .join("")}
              </div>
            </div>
          </article>
          <article class="card">
            <h2>Informes generados</h2>
            <div class="gen-report-row head"><span>Distrito</span><span>Rango</span><span>Generado</span><span></span></div>
            ${state.reports.generated
              .map(
                (g, i) => `<div class="gen-report-row">
                  <strong>${esc(g.district)}</strong>
                  <span>${esc(g.range)}</span>
                  <span>${esc(g.date)}</span>
                  <button class="row-action" type="button" data-download-municipal="${i}">Ver PDF</button>
                </div>`,
              )
              .join("")}
          </article>
        </aside>
      </section>`;
  }

  function reportDetailView() {
    const d = state.reports.district;
    const range = state.reports.range;
    const data = getMunicipalDataset(d, range);
    const maxMonthVal = Math.max(...data.months.map((m) => m.val), 1);

    return `${pageHead("Reportes / Informe municipal", `Informe municipal · ${esc(d)}`, `${esc(range)} · Avance hacia el ODS 12`, "Informe listo", "green")}
      <section class="metric-grid">
        <article class="metric"><div><span>Plástico evitado</span></div><strong>${esc(data.plastic)}</strong><small>Consolidado del distrito</small></article>
        <article class="metric"><div><span>Tasa de devolución promedio</span></div><strong>${esc(data.returnRate)}</strong><small>Meta municipal: 90%</small></article>
        <article class="metric tinted"><div><span>CO₂ no emitido</span></div><strong>${esc(data.co2)}</strong><small>Estimado del trimestre</small></article>
      </section>
      <section class="grid-2-equal">
        <article class="card">
          <h2>Plástico evitado por mes (kg)</h2>
          <div class="bar-chart">
            ${data.months
              .map((m) => {
                const h = Math.round((m.val / maxMonthVal) * 100);
                return `<div>
                  <div class="chart-tooltip">${esc(m.label)}: <strong>${m.val} kg</strong> evitados</div>
                  <strong>${m.val}</strong>
                  <i style="height:${h}%"></i>
                  <small>${esc(m.label)}</small>
                </div>`;
              })
              .join("")}
          </div>
        </article>
        <article class="card">
          <h2>Avance frente a las metas municipales</h2>
          <div class="goal-row head"><span>Meta</span><span>Objetivo</span><span>Actual</span><span>Avance</span></div>
          ${data.goals
            .map(
              (g) => `<div class="goal-row"><strong>${esc(g.name)}</strong><span>${esc(g.target)}</span><span>${esc(g.current)}</span><span class="badge green">${esc(g.pct)}</span></div>`,
            )
            .join("")}
        </article>
      </section>
      <div class="button-row" style="margin-top:24px">
        <button class="btn primary" type="button" id="download-current-municipal-pdf">Descargar PDF</button>
        <button class="btn outline" type="button" id="open-schedule-modal">Programar envío automático</button>
        ${button("Volver a Reportes", "reports", "subtle")}
      </div>`;
  }

  // ============================================================
  // 29 · PERFIL DE LA PLANTA
  // ============================================================
  function profileView() {
    const p = state.plant;
    return `${pageHead("Perfil de la planta", "Perfil de la planta", "Datos de la planta, tu equipo y tus preferencias.")}
      <section class="profile-grid">
        <div class="summary-column">
          <article class="card">
            <div class="card-header-row">
              <h2>Datos de la planta</h2>
              ${!p.editingProfile ? `<button class="btn outline sm" type="button" id="edit-profile-btn">Editar datos</button>` : ""}
            </div>
            ${
              p.editingProfile
                ? `<form class="form-card" id="profile-edit-form">
                    <label>Nombre<input id="prof-name" value="${esc(p.name)}" required></label>
                    <label>Dirección<input id="prof-address" value="${esc(p.address)}" required></label>
                    <label>Correo de contacto<input id="prof-email" type="email" value="${esc(p.email)}" required></label>
                    <div class="button-row">
                      <button class="btn primary sm" type="submit">Guardar cambios</button>
                      <button class="btn outline sm" type="button" id="cancel-profile-edit">Cancelar</button>
                    </div>
                  </form>`
                : detailRows([
                    ["Nombre", esc(p.name)],
                    ["Dirección", esc(p.address)],
                    ["Correo de contacto", esc(p.email)],
                  ])
            }
          </article>

          <article class="card">
            <div class="card-header-row">
              <h2>Equipo</h2>
              <button class="btn outline sm" type="button" id="open-team-modal">+ Agregar integrante</button>
            </div>
            ${p.team.map((m) => `<div class="team-row"><strong>${esc(m.name)}</strong><span>${esc(m.role)}</span></div>`).join("")}
          </article>
        </div>

        <div class="summary-column">
          <article class="card">
            <h2>Notificaciones</h2>
            <div class="toggle-row">
              <div><strong>Alertas operativas</strong><small>Lotes, devoluciones y despachos</small></div>
              <label class="switch"><input type="checkbox" data-toggle-notif="operational" ${p.notifications.operational ? "checked" : ""}><span class="switch-slider"></span></label>
            </div>
            <div class="toggle-row">
              <div><strong>Alertas de merma</strong><small>Aviso al superar el 15% mensual · Siempre activa</small></div>
              <label class="switch"><input type="checkbox" checked disabled><span class="switch-slider"></span></label>
            </div>
            <div class="toggle-row">
              <div><strong>Novedades y comunicaciones comerciales</strong><small>Noticias de Refill &amp; Go</small></div>
              <label class="switch"><input type="checkbox" data-toggle-notif="marketing" ${p.notifications.marketing ? "checked" : ""}><span class="switch-slider"></span></label>
            </div>
          </article>

          <article class="card">
            <h2>Legal</h2>
            <div class="legal-links">
              <button class="legal-link" type="button" data-legal="terms"><span>Términos del Servicio</span><span>→</span></button>
              <button class="legal-link" type="button" data-legal="privacy"><span>Política de Protección de Datos Personales</span><span>→</span></button>
            </div>
          </article>
        </div>
      </section>
      <div class="profile-footer-bar">
        <span>Los cambios se guardan automáticamente en este navegador.</span>
        <button class="btn subtle sm" type="button" id="open-reset-modal">Restablecer datos iniciales</button>
      </div>`;
  }

  // ============================================================
  // 30 · CENTRO DE AYUDA
  // ============================================================
  function helpView() {
    const categories = ["Consumidores", "Comercios", "Higiene e inocuidad", "Eco-puntos"];
    const q = state.help.query.trim().toLowerCase();
    const filtered = state.help.faqs.filter((f) => {
      const catOk = q ? true : f.category === state.help.category;
      const textOk = !q || `${f.q} ${f.a}`.toLowerCase().includes(q);
      return catOk && textOk;
    });

    return `${pageHead("Ayuda y soporte", "Centro de ayuda", "Resuelve tus dudas operativas sin esperar.")}
      <div class="help-search-bar">
        <label class="search-field">
          <input id="help-search" value="${esc(state.help.query)}" placeholder="Buscar por palabra clave (ej. lavado, sello, desgaste)">
          ${icon(ASSETS.search)}
        </label>
        <div class="pill-row">
          ${categories
            .map((cat) => `<button class="pill ${state.help.category === cat && !q ? "active" : ""}" type="button" data-help-cat="${cat}">${cat}</button>`)
            .join("")}
        </div>
      </div>
      <div class="faq-list" id="faq-list">
        ${
          filtered.length
            ? filtered
                .map((f, idx) => `<details ${f.open || idx === 0 ? "open" : ""}><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`)
                .join("")
            : `<article class="card"><p>No encontramos resultados para “${esc(state.help.query)}”. Prueba con otra palabra o contacta a soporte.</p></article>`
        }
      </div>
      ${
        state.help.tickets.length
          ? `<h2 class="section-title">Tus consultas recientes</h2>
             <div class="ticket-list">
               ${state.help.tickets
                 .map(
                   (tk) => `<div class="ticket-item">
                     <div><strong>${esc(tk.id)} · ${esc(tk.subject)}</strong><small>${esc(tk.message)} · Enviado ${esc(tk.createdAt)}</small></div>
                     <span class="badge green">Recibida</span>
                   </div>`,
                 )
                 .join("")}
             </div>`
          : ""
      }
      <article class="help-cta">
        <div>
          <h3>¿No encontraste tu respuesta?</h3>
          <p>Escríbenos y te ayudamos con tu consulta.</p>
        </div>
        <button class="btn primary" type="button" id="open-support-modal">Contactar a soporte</button>
      </article>`;
  }

  // ============================================================
  // MODALES INTERACTIVOS
  // ============================================================
  function openLotInspectModal(code) {
    const lot = state.lots.find((l) => l.code === code);
    if (!lot) return;
    let actionHtml = "";
    if (lot.status === "En planta" || lot.status === "En lavado") {
      actionHtml = `<button class="btn primary" type="button" data-open-technical="${esc(lot.code)}">${lot.status === "En planta" ? "Iniciar higienización" : "Continuar lavado"}</button>`;
    } else if (lot.status === "Listo para despacho") {
      actionHtml = `<button class="btn primary" type="button" data-open-dispatch="${esc(lot.code)}">Programar despacho</button>`;
    }
    openModal(`
      <div class="modal-head">
        <h2>Lote ${esc(lot.code)}</h2>
        <button class="modal-close" type="button" data-close-modal aria-label="Cerrar">&times;</button>
      </div>
      <p>Detalle operativo del lote ingresado a ${esc(state.plant.name)}.</p>
      ${detailRows([
        ["Comercio o zona", esc(lot.shop)],
        ["Envases", `${lot.count} unidades`],
        ["Llegada", `${esc(lot.date || "08/10/2026")} · ${esc(lot.time)}`],
        ["Estado actual", `<em class="badge ${lot.tone}">${esc(lot.status)}</em>`],
        ...(lot.seal ? [["Sello de inocuidad", esc(lot.seal)]] : []),
      ])}
      <div class="modal-actions">
        <button class="btn outline" type="button" data-close-modal>Cerrar</button>
        ${actionHtml}
      </div>
    `);
  }

  function openForgotModal() {
    openModal(`
      <div class="modal-head">
        <h2>Recuperar contraseña</h2>
        <button class="modal-close" type="button" data-close-modal aria-label="Cerrar">&times;</button>
      </div>
      <p>Ingresa tu correo institucional y te enviaremos un enlace temporal para restablecer tu acceso.</p>
      <form class="modal-form" id="forgot-form">
        <label>Correo institucional<input id="forgot-email" type="email" value="mateo.benavides@acopioverde.pe" required></label>
        <div class="modal-actions">
          <button class="btn outline" type="button" data-close-modal>Cancelar</button>
          <button class="btn primary" type="submit">Enviar instrucciones</button>
        </div>
      </form>
    `);
  }

  function openRetireModal() {
    const c = state.trace.containers[state.trace.selectedId];
    if (!c) return;
    openModal(`
      <div class="modal-head">
        <h2>Retirar envase ${esc(c.id)}</h2>
        <button class="modal-close" type="button" data-close-modal aria-label="Cerrar">&times;</button>
      </div>
      <p>El estado cambiará a “Retirado / Reciclado final” y el envase no volverá a despacharse.</p>
      <form class="modal-form" id="retire-container-form">
        <fieldset style="margin-top:0">
          <legend>Motivo del retiro</legend>
          <div class="radio-stack">
            <label class="radio-option selected"><input type="radio" name="retire-reason" value="vida útil cumplida" checked> Vida útil cumplida</label>
            <label class="radio-option"><input type="radio" name="retire-reason" value="daño irreparable"> Daño irreparable</label>
          </div>
        </fieldset>
        <div class="modal-actions">
          <button class="btn outline" type="button" data-close-modal>Cancelar</button>
          <button class="btn primary" type="submit">Confirmar retiro</button>
        </div>
      </form>
    `);
  }

  function openScheduleModal() {
    const d = state.reports.district.toLowerCase().replaceAll(" ", "");
    openModal(`
      <div class="modal-head">
        <h2>Programar envío automático</h2>
        <button class="modal-close" type="button" data-close-modal aria-label="Cerrar">&times;</button>
      </div>
      <p>El informe se generará y enviará solo, sin que tengas que hacerlo cada mes.</p>
      <form class="modal-form" id="schedule-report-form">
        <label>Destinatario institucional<input id="sched-email" type="email" value="gerencia.ambiental@${d}.gob.pe" required></label>
        <div class="two-columns">
          <label>Frecuencia<select id="sched-freq"><option>Mensual · día 1</option><option>Trimestral · día 1</option></select></label>
          <label>Hora de envío<select id="sched-time"><option>08:00</option><option>10:00</option><option>15:00</option></select></label>
        </div>
        <label>Formato<select id="sched-format"><option>PDF</option><option>Excel</option></select></label>
        <div class="modal-actions">
          <button class="btn outline" type="button" data-close-modal>Cancelar</button>
          <button class="btn primary" type="submit">Guardar programación</button>
        </div>
      </form>
    `);
  }

  function openSupportModal() {
    openModal(`
      <div class="modal-head">
        <h2>Contactar a soporte</h2>
        <button class="modal-close" type="button" data-close-modal aria-label="Cerrar">&times;</button>
      </div>
      <p>Responderemos en un máximo de un día hábil · Lunes a viernes, 08:00 a 18:00 · soporte@refillandgo.pe</p>
      <form class="modal-form" id="support-modal-form">
        <label>Asunto<select id="sup-subject"><option>Consulta operativa</option><option>Problema técnico</option><option>Corrección de datos</option></select></label>
        <label>Mensaje<textarea id="sup-msg" required placeholder="Cuéntanos cómo podemos ayudarte"></textarea></label>
        <div class="modal-actions">
          <button class="btn outline" type="button" data-close-modal>Cancelar</button>
          <button class="btn primary" type="submit">Enviar consulta</button>
        </div>
      </form>
    `);
  }

  function openTeamModal() {
    openModal(`
      <div class="modal-head">
        <h2>Agregar integrante</h2>
        <button class="modal-close" type="button" data-close-modal aria-label="Cerrar">&times;</button>
      </div>
      <p>Registra a un miembro operativo de ${esc(state.plant.name)}.</p>
      <form class="modal-form" id="team-modal-form">
        <label>Nombre completo<input id="team-name" required placeholder="Ej. Carla Mendoza"></label>
        <label>Rol en planta
          <select id="team-role">
            <option>Operador de higienización</option>
            <option>Analista de calidad</option>
            <option>Coordinador de despacho</option>
            <option>Coordinadora ambiental</option>
          </select>
        </label>
        <div class="modal-actions">
          <button class="btn outline" type="button" data-close-modal>Cancelar</button>
          <button class="btn primary" type="submit">Agregar al equipo</button>
        </div>
      </form>
    `);
  }

  function openResetModal() {
    openModal(`
      <div class="modal-head">
        <h2>Restablecer datos iniciales</h2>
        <button class="modal-close" type="button" data-close-modal aria-label="Cerrar">&times;</button>
      </div>
      <p>Esto restaurará los lotes, certificados, envases y configuraciones al estado original de demostración.</p>
      <div class="modal-actions">
        <button class="btn outline" type="button" data-close-modal>Cancelar</button>
        <button class="btn danger" type="button" id="confirm-reset-demo">Sí, restablecer</button>
      </div>
    `);
  }

  function openLegalModal(kind) {
    const isTerms = kind === "terms";
    openModal(`
      <div class="modal-head">
        <h2>${isTerms ? "Términos del Servicio" : "Política de Protección de Datos Personales"}</h2>
        <button class="modal-close" type="button" data-close-modal aria-label="Cerrar">&times;</button>
      </div>
      <p>${
        isTerms
          ? "El uso del Portal de Aliados Ambientales de Refill & Go regula la trazabilidad de lotes, el registro técnico de higienización (temperatura mínima estandarizada de 80 °C), la emisión de sellos digitales de inocuidad, los certificados de impacto ambiental (mínimo 100 envases retornados por periodo) y los reportes municipales de transparencia."
          : "Los datos institucionales, operativos y de contacto registrados por la planta aliada se tratan exclusivamente para la gestión circular de envases reutilizables, auditorías de inocuidad y cumplimiento de metas ambientales municipales, en estricto cumplimiento de la Ley N.º 29733 de Protección de Datos Personales."
      }</p>
      <div class="modal-actions">
        <button class="btn primary" type="button" data-close-modal>Entendido</button>
      </div>
    `);
  }

  // ============================================================
  // DESCARGAS REALES (PDF + EXCEL CSV)
  // ============================================================
  function exportCertPDF(shopName) {
    const period = state.certificates.period;
    const cert =
      (state.certificates.byPeriod[period] || []).find((c) => c.shop === shopName) ||
      state.certificates.byPeriod["Octubre 2026"].find((c) => c.shop === shopName);
    if (!cert) return;
    downloadRealPDF(
      `${cert.code || "certificado"}-${shopName.toLowerCase().replaceAll(" ", "-")}.pdf`,
      `Certificado de impacto ambiental · N.° ${cert.code || "CIA-2026-0187"}`,
      `Periodo acreditado: ${period} · Verificación digital QR`,
      [
        `Comercio acreditado: ${cert.shop}`,
        `Planta emisora: ${state.plant.name} (${state.plant.address})`,
        `Correo de envío: ${cert.email}`,
      ],
      [
        {
          title: "Resultados ambientales verificados",
          rows: [
            ["Envases retornados en el periodo", `${cert.returned} envases`],
            ["Plástico de un solo uso evitado", plasticFromContainers(cert.returned)],
            ["Factor de cálculo estandarizado", "25 g de plástico por envase reutilizado"],
            ["Estado de validación", "Cumple mínimo de 100 envases · Verificado"],
          ],
        },
        {
          title: "Emisión y trazabilidad",
          rows: [
            ["Código de certificado", cert.code || "CIA-2026-0187"],
            ["Fecha de emisión", cert.issuedDate || "8 de octubre de 2026"],
            ["Responsable de planta", `${state.plant.manager} (${state.plant.role})`],
          ],
        },
      ],
    );
  }

  function exportMunicipalPDF(district, range) {
    const data = getMunicipalDataset(district, range);
    downloadRealPDF(
      `informe-municipal-${district.toLowerCase().replaceAll(" ", "-")}.pdf`,
      `Informe municipal · ${district}`,
      `${range} · Avance hacia el ODS 12`,
      [
        `Planta operadora: ${state.plant.name}`,
        `Distrito reportado: ${district} · ${range}`,
        `Plan de referencia: ${state.reports.plan}`,
      ],
      [
        {
          title: "Indicadores consolidados del trimestre",
          rows: [
            ["Plástico evitado", data.plastic],
            ["Tasa de devolución promedio", data.returnRate],
            ["CO2 no emitido estimado", data.co2],
          ],
        },
        {
          title: "Plástico evitado por mes (kg)",
          rows: data.months.map((m) => [m.label, `${m.val} kg`]),
        },
        {
          title: "Avance frente a metas municipales (ODS 12)",
          rows: data.goals.map((g) => [`${g.name} (Meta: ${g.target})`, `${g.current} · ${g.pct}`]),
        },
      ],
    );
  }

  function exportQualityPDF() {
    const periodData = state.quality.byPeriod[state.quality.period] || state.quality.byPeriod["Octubre 2026"];
    downloadRealPDF(
      `reporte-calidad-mermas-${state.quality.period.toLowerCase().replaceAll(" ", "-")}.pdf`,
      `Reporte de Calidad y Mermas · ${state.quality.period}`,
      `Consolidado operativo · Umbral de alerta: 15% mensual`,
      [
        `Planta: ${state.plant.name}`,
        `Merma del periodo: ${periodData.mermaPeriod} (${periodData.lotsAnalyzed} lotes analizados)`,
        `Lotes con contaminación: ${periodData.contaminatedLots}`,
      ],
      [
        {
          title: "Merma por comercio emisor",
          rows: periodData.shops.map((s) => [`${s.name} (${s.status})`, `${s.merma.toFixed(1)}%`]),
        },
        {
          title: "Detalle de contaminación por lote",
          rows: periodData.lotBars.map((b) => [
            `Lote LOT-2026-${b.lot}`,
            `${b.total}% (Org ${b.organic}% · Gra ${b.grease}% · Daño ${b.damage}%)`,
          ]),
        },
      ],
    );
  }

  function exportQualityCSV() {
    const periodData = state.quality.byPeriod[state.quality.period] || state.quality.byPeriod["Octubre 2026"];
    downloadRealCSV(
      `calidad-mermas-${state.quality.period.toLowerCase().replaceAll(" ", "-")}.csv`,
      ["Periodo", "Comercio", "Merma (%)", "Materia orgánica (%)", "Grasa (%)", "Daño físico (%)", "Estado", "Correo"],
      periodData.shops.map((s) => [
        state.quality.period,
        s.name,
        s.merma.toFixed(1),
        s.causes.organic,
        s.causes.grease,
        s.causes.damage,
        s.status,
        s.email,
      ]),
    );
  }

  function exportSealPDF(lotCode) {
    const lot = state.lots.find((l) => l.code === lotCode) || state.lastApprovedLot;
    downloadRealPDF(
      `${lot.seal || "SIN-2026-0148"}.pdf`,
      `Sello Digital de Inocuidad · ${lot.seal || "SIN-2026-0148"}`,
      `Lote ${lot.code} · Habilitado para despacho`,
      [
        `Planta: ${state.plant.name}`,
        `Comercio origen: ${lot.shop} · ${lot.count} envases`,
        `Firmado digitalmente por: ${state.plant.manager}`,
      ],
      [
        {
          title: "Parámetros técnicos aprobados",
          rows: [
            ["Temperatura de lavado", lot.temp || "85 °C (Mínimo: 80 °C)"],
            ["Solución sanitizante", lot.solution || "Amonio cuaternario · 200 ppm"],
            ["Control microbiológico", "Conforme"],
            ["Hora de aprobación", `${lot.signedAt || nowTime()} h`],
          ],
        },
      ],
    );
  }

  // ============================================================
  // ROUTER (CON HISTORIAL HASH REAL)
  // ============================================================
  const routes = {
    login: renderLogin,
    dashboard: () => renderShell("dashboard", dashboardView()),
    reception: () => renderShell("reception", receptionView()),
    scan: () => renderShell("reception", scanView()),
    register: () => renderShell("reception", registerView()),
    registered: () => renderShell("reception", registeredView()),
    hygiene: () => renderShell("hygiene", hygieneView()),
    technical: () => renderShell("hygiene", technicalView()),
    approved: () => renderShell("hygiene", approvedView()),
    dispatch: () => renderShell("hygiene", dispatchView()),
    dispatched: () => renderShell("hygiene", dispatchedView()),
    quality: () => renderShell("quality", qualityView()),
    "quality-contact": () => renderShell("quality", qualityContactView()),
    "quality-sent": () => renderShell("quality", qualitySentView()),
    trace: () => renderShell("trace", traceView()),
    "trace-scan": () => renderShell("trace", traceScanView()),
    "trace-detail": () => renderShell("trace", traceDetailView()),
    "trace-history": () => renderShell("trace", traceHistoryView()),
    certificates: () => renderShell("certificates", certificatesView()),
    "cert-preview": () => renderShell("certificates", certPreviewView()),
    "cert-issued": () => renderShell("certificates", certIssuedView()),
    shops: () => renderShell("shops", shopsView()),
    "shop-detail": () => renderShell("shops", shopDetailView()),
    reports: () => renderShell("reports", reportsView()),
    "report-detail": () => renderShell("reports", reportDetailView()),
    profile: () => renderShell("profile", profileView()),
    help: () => renderShell("help", helpView()),
  };

  function go(route, pushHash = true) {
    closeModal();
    setSidebarOpen(false);
    const target = !state.loggedIn ? "login" : routes[route] ? route : "dashboard";
    state.route = target;
    saveState();
    if (pushHash && window.location.hash !== `#${target}`) {
      window.location.hash = `#${target}`;
    }
    routes[target]();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // ============================================================
  // SIMULACIÓN REALISTA DE ESCÁNER QR
  // ============================================================
  function runScannerCycle(kind) {
    const isLot = kind === "lot";
    const box = document.querySelector(isLot ? "#lot-scanner-box" : "#env-scanner-box");
    const status = document.querySelector(isLot ? "#lot-scanner-status" : "#env-scanner-status");
    const btn = document.querySelector(isLot ? "#rescan-lot-btn" : "#rescan-env-btn");
    if (!box || !status) return;
    box.classList.add("scanning");
    status.textContent = "Leyendo código QR...";
    if (btn) btn.disabled = true;

    setTimeout(() => {
      if (isLot) {
        state.scanLotIndex = (state.scanLotIndex + 1) % state.scannedLotPool.length;
        saveState();
        go("scan", false);
        const item = state.scannedLotPool[state.scanLotIndex];
        notify(`QR detectado: ${item.code} (${item.shop})`);
      } else {
        state.trace.scanIndex = (state.trace.scanIndex + 1) % state.trace.scanPool.length;
        saveState();
        go("trace-scan", false);
        const id = state.trace.scanPool[state.trace.scanIndex];
        notify(`Envase detectado: ${id}`);
      }
    }, 900);
  }

  // ============================================================
  // EVENTOS GLOBALES (CLICKS)
  // ============================================================
  document.addEventListener("click", (event) => {
    const t = event.target;

    if (t.closest("#menu-button")) {
      const isOpen = document.querySelector("#sidebar")?.classList.contains("open");
      setSidebarOpen(!isOpen);
      return;
    }
    if (t.closest("#sidebar-close") || t.id === "sidebar-backdrop") {
      setSidebarOpen(false);
      return;
    }
    if (t.closest("[data-close-modal]") || t.id === "modal-root") {
      closeModal();
      return;
    }
    if (t.closest("#logout-btn")) {
      state.loggedIn = false;
      saveState();
      go("login");
      notify("Sesión cerrada correctamente.");
      return;
    }
    if (t.closest("#open-forgot-modal")) {
      openForgotModal();
      return;
    }

    // Recepción
    if (t.closest("#go-new-register")) {
      const nextCode = `LOT-2026-${String(state.nextLotNumber).padStart(4, "0")}`;
      state.pendingRegisterLot = { code: nextCode, shop: "Café La Botica", count: 150, obs: "" };
      go("register");
      return;
    }
    if (t.closest("#use-scanned-lot")) {
      const scanned = state.scannedLotPool[state.scanLotIndex % state.scannedLotPool.length];
      state.pendingRegisterLot = { ...scanned };
      go("register");
      return;
    }
    if (t.closest("#rescan-lot-btn")) {
      runScannerCycle("lot");
      return;
    }
    const inspectLot = t.closest("[data-inspect-lot]");
    if (inspectLot) {
      openLotInspectModal(inspectLot.dataset.inspectLot);
      return;
    }

    // Higienización y despacho
    const openTech = t.closest("[data-open-technical]");
    if (openTech) {
      state.selectedTechnicalLot = openTech.dataset.openTechnical;
      go("technical");
      return;
    }
    if (t.closest("#save-wash-draft")) {
      const code = document.querySelector("#tech-lot-select")?.value;
      const temp = Number(document.querySelector("#wash-temp")?.value || 85);
      const solution = document.querySelector("#wash-solution")?.value || "Amonio cuaternario · 200 ppm";
      const control = document.querySelector('input[name="control"]:checked')?.value || "ok";
      if (code) {
        state.washDrafts[code] = { temp, solution, control };
        const lot = state.lots.find((l) => l.code === code);
        if (lot && lot.status === "En planta") {
          lot.status = "En lavado";
          lot.tone = "yellow";
          lot.tag = `${temp} °C · En proceso`;
          syncShopLotStatus(code, "En lavado", "yellow");
        }
        touchUpdated();
        notify(`Borrador guardado para ${code}. El lote pasó a “En lavado”.`);
        go("hygiene");
      }
      return;
    }
    const dlSeal = t.closest("[data-download-seal]");
    if (dlSeal) {
      exportSealPDF(dlSeal.dataset.downloadSeal);
      return;
    }
    const openDispatch = t.closest("[data-open-dispatch]");
    if (openDispatch) {
      const code = openDispatch.dataset.openDispatch;
      const lot = state.lots.find((l) => l.code === code);
      state.dispatchSelection.selectedCodes = [code];
      if (lot) {
        const shopMatch = state.shops.items.find((s) => s.name === lot.shop);
        if (shopMatch) state.dispatchSelection.shop = `${shopMatch.name} · ${shopMatch.zone}`;
      }
      go("dispatch");
      return;
    }
    if (t.closest("#advance-dispatch-step")) {
      if (state.lastDispatch.step < 3) {
        state.lastDispatch.step += 1;
        const newStatus = state.lastDispatch.step === 2 ? "En ruta" : "Entregado";
        const newTone = state.lastDispatch.step === 2 ? "yellow" : "neutral";
        state.lastDispatch.codes.forEach((code) => {
          const lot = state.lots.find((l) => l.code === code);
          if (lot) {
            lot.status = newStatus;
            lot.tone = newTone;
          }
          syncShopLotStatus(code, newStatus, newTone);
        });
        touchUpdated();
        go("dispatched", false);
        notify(state.lastDispatch.step === 2 ? "Despacho marcado en ruta." : "Entrega confirmada en comercio.");
      }
      return;
    }

    // Calidad y mermas
    if (t.closest("#export-quality-pdf")) {
      exportQualityPDF();
      return;
    }
    if (t.closest("#export-quality-excel")) {
      exportQualityCSV();
      return;
    }
    const selectQualityShop = t.closest("[data-select-quality-shop]");
    if (selectQualityShop) {
      state.quality.selectedShop = selectQualityShop.dataset.selectQualityShop;
      go("quality", false);
      return;
    }
    if (t.closest("#quality-reset-shop")) {
      state.quality.selectedShop = "Todos los comercios";
      go("quality", false);
      return;
    }
    const contactShopBtn = t.closest("[data-contact-shop]");
    if (contactShopBtn) {
      state.quality.contactShop = contactShopBtn.dataset.contactShop;
      go("quality-contact");
      return;
    }

    // Trazabilidad
    if (t.closest("#rescan-env-btn")) {
      runScannerCycle("env");
      return;
    }
    const openContainer = t.closest("[data-open-container]");
    if (openContainer) {
      state.trace.selectedId = openContainer.dataset.openContainer;
      state.trace.notFoundQuery = "";
      state.trace.historyFilter = "Todos";
      state.trace.historyPage = 1;
      go("trace-detail");
      return;
    }
    const historyFilterBtn = t.closest("[data-history-filter]");
    if (historyFilterBtn) {
      state.trace.historyFilter = historyFilterBtn.dataset.historyFilter;
      state.trace.historyPage = 1;
      go("trace-history", false);
      return;
    }
    const historyPageBtn = t.closest("[data-history-page]");
    if (historyPageBtn) {
      const dir = historyPageBtn.dataset.historyPage;
      state.trace.historyPage += dir === "next" ? 1 : -1;
      go("trace-history", false);
      return;
    }
    if (t.closest("#export-trace-csv")) {
      const c = state.trace.containers[state.trace.selectedId] || state.trace.containers["ENV-2026-089"];
      const filter = state.trace.historyFilter;
      const rows = filter === "Todos" ? c.history : c.history.filter((h) => h.category === filter);
      downloadRealCSV(
        `historial-${c.id}.csv`,
        ["Envase", "Fecha", "Evento", "Lugar", "Lote"],
        rows.map((r) => [c.id, r.date, r.event, r.place, r.lot]),
      );
      return;
    }
    if (t.closest("#open-retire-modal")) {
      openRetireModal();
      return;
    }

    // Certificados
    const previewCertBtn = t.closest("[data-preview-cert]");
    if (previewCertBtn) {
      state.certificates.period = "Octubre 2026";
      state.certificates.selectedShop = previewCertBtn.dataset.previewCert;
      go("cert-preview");
      return;
    }
    const dlCertBtn = t.closest("[data-download-cert]");
    if (dlCertBtn) {
      exportCertPDF(dlCertBtn.dataset.downloadCert);
      return;
    }
    if (t.closest("#confirm-issue-cert")) {
      const items = getPeriodCerts();
      const cert = items.find((c) => c.shop === state.certificates.selectedShop);
      if (cert) {
        cert.issued = true;
        cert.status = `Emitido ${nowDateShort()}`;
        cert.tone = "neutral";
        cert.issuedDate = "8 de octubre de 2026";
        if (!cert.code) {
          cert.code = `CIA-2026-${String(state.nextCertNumber).padStart(4, "0")}`;
          state.nextCertNumber += 1;
        }
        const shop = state.shops.items.find((s) => s.name === cert.shop);
        if (shop) {
          shop.certStatus = cert.status;
          shop.certTone = "neutral";
        }
        touchUpdated();
      }
      go("cert-issued");
      return;
    }

    // Comercios
    const openShop = t.closest("[data-open-shop]");
    if (openShop) {
      state.shops.selectedShop = openShop.dataset.openShop;
      go("shop-detail");
      return;
    }

    // Reportes municipales
    if (t.closest("#download-current-municipal-pdf")) {
      exportMunicipalPDF(state.reports.district, state.reports.range);
      return;
    }
    const dlMun = t.closest("[data-download-municipal]");
    if (dlMun) {
      const rec = state.reports.generated[Number(dlMun.dataset.downloadMunicipal)];
      if (rec) exportMunicipalPDF(rec.district, rec.fullRange || "Trimestral abr-jun 2026");
      return;
    }
    const toggleAuto = t.closest("[data-toggle-autosend]");
    if (toggleAuto) {
      const item = state.reports.autoSends.find((a) => a.id === toggleAuto.dataset.toggleAutosend);
      if (item) {
        const pausing = item.status !== "Pausado";
        item.status = pausing ? "Pausado" : "Activo";
        item.tone = pausing ? "neutral" : "green";
        touchUpdated();
        go("reports", false);
        notify(`Envío automático a ${item.recipient}: ${item.status}.`);
      }
      return;
    }
    if (t.closest("#open-schedule-modal")) {
      openScheduleModal();
      return;
    }

    // Perfil y Equipo
    if (t.closest("#edit-profile-btn")) {
      state.plant.editingProfile = true;
      go("profile", false);
      return;
    }
    if (t.closest("#cancel-profile-edit")) {
      state.plant.editingProfile = false;
      go("profile", false);
      return;
    }
    if (t.closest("#open-team-modal")) {
      openTeamModal();
      return;
    }
    if (t.closest("#open-reset-modal")) {
      openResetModal();
      return;
    }
    if (t.closest("#confirm-reset-demo")) {
      localStorage.removeItem(STORAGE_KEY);
      state = createInitialState();
      state.loggedIn = true;
      saveState();
      closeModal();
      go("dashboard");
      notify("Datos de la planta restablecidos al estado inicial.");
      return;
    }
    const legalBtn = t.closest("[data-legal]");
    if (legalBtn) {
      openLegalModal(legalBtn.dataset.legal);
      return;
    }

    // Ayuda
    const helpCatBtn = t.closest("[data-help-cat]");
    if (helpCatBtn) {
      state.help.category = helpCatBtn.dataset.helpCat;
      state.help.query = "";
      go("help", false);
      return;
    }
    if (t.closest("#open-support-modal")) {
      openSupportModal();
      return;
    }

    // Rutas generales
    const routeButton = t.closest("[data-route]");
    if (routeButton) {
      const route = routeButton.dataset.route;
      if (route === "quality") state.quality.selectedShop = "Todos los comercios";
      if (route === "reports") state.reports.scheduledNotice = false;
      if (route === "trace") state.trace.notFoundQuery = "";
      go(route);
      return;
    }
  });

  // ============================================================
  // EVENTOS DE FORMULARIOS (SUBMIT)
  // ============================================================
  document.addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.target;

    if (form.id === "login-form") {
      const email = document.querySelector("#email")?.value.trim();
      const pass = document.querySelector("#password")?.value || "";
      const terms = document.querySelector("#terms")?.checked;
      const error = document.querySelector("#login-error");
      if (!email || !email.includes("@")) {
        error.textContent = "Ingresa un correo institucional válido.";
        return;
      }
      if (pass.length < 6) {
        error.textContent = "La contraseña debe tener al menos 6 caracteres.";
        return;
      }
      if (!terms) {
        error.textContent = "Debes aceptar los términos para continuar.";
        return;
      }
      state.loggedIn = true;
      touchUpdated();
      go("dashboard");
      notify(`Bienvenido de vuelta, ${state.plant.manager}.`);
      return;
    }

    if (form.id === "forgot-form") {
      const email = document.querySelector("#forgot-email")?.value.trim();
      closeModal();
      notify(`Enviamos instrucciones de recuperación a ${email}.`);
      return;
    }

    if (form.id === "register-form") {
      const codeInput = document.querySelector("#reg-code");
      const qtyInput = document.querySelector("#quantity");
      const errEl = document.querySelector("#reg-error");
      const code = codeInput.value.trim().toUpperCase();
      const shop = document.querySelector("#reg-shop").value;
      const count = parseInt(qtyInput.value, 10);

      if (!code) {
        errEl.textContent = "Ingresa un código de lote válido.";
        errEl.classList.remove("hidden");
        return;
      }
      if (!Number.isInteger(count) || count < 1) {
        errEl.textContent = "La cantidad de envases debe ser un número entero mayor a cero.";
        errEl.classList.remove("hidden");
        qtyInput.classList.add("input-invalid");
        return;
      }
      if (state.lots.some((l) => l.code === code)) {
        errEl.textContent = `El lote ${code} ya existe. Usa un código diferente.`;
        errEl.classList.remove("hidden");
        codeInput.classList.add("input-invalid");
        return;
      }

      const prevInventory = state.plant.inventoryTotal;
      state.lots.unshift({
        code,
        shop,
        count,
        date: "08/10/2026",
        time: nowTime(),
        period: "Hoy",
        status: "En planta",
        tone: "neutral",
        tag: "Recién llegado",
        seal: "",
      });
      state.plant.inventoryTotal += count;
      state.nextLotNumber += 1;
      state.lastRegisteredLot = { code, shop, count, prevInventory };
      state.selectedTechnicalLot = code;
      syncShopAndCertificateOnNewLot(shop, count, code);
      touchUpdated();
      go("registered");
      return;
    }

    if (form.id === "technical-form") {
      const code = document.querySelector("#tech-lot-select").value;
      const tempInput = document.querySelector("#wash-temp");
      const temp = Number(tempInput.value);
      const solution = document.querySelector("#wash-solution").value;
      const control = document.querySelector('input[name="control"]:checked')?.value || "ok";
      const errEl = document.querySelector("#tech-error");

      if (!Number.isFinite(temp) || temp < 80) {
        errEl.textContent = "La temperatura de lavado debe ser de al menos 80 °C para cumplir el estándar de inocuidad.";
        errEl.classList.remove("hidden");
        tempInput.classList.add("input-invalid");
        return;
      }

      const lot = state.lots.find((l) => l.code === code);
      if (!lot) return;

      if (control === "no") {
        lot.status = "En lavado";
        lot.tone = "yellow";
        lot.tag = "Requiere re-lavado";
        syncShopLotStatus(code, "En lavado", "yellow");
        touchUpdated();
        go("hygiene");
        notify(`Lote ${code} marcado como No conforme. Se devolvió a “En lavado”.`);
        return;
      }

      const seal = code.replace("LOT-", "SIN-");
      const signedAt = nowTime();
      lot.status = "Listo para despacho";
      lot.tone = "green";
      lot.tag = seal;
      lot.seal = seal;
      lot.temp = `${temp} °C`;
      lot.solution = solution;
      lot.signedAt = signedAt;
      delete state.washDrafts[code];

      state.lastApprovedLot = {
        code: lot.code,
        shop: lot.shop,
        count: lot.count,
        temp: `${temp} °C`,
        solution,
        seal,
        signedAt,
      };
      syncShopLotStatus(code, "Listo para despacho", "green");
      touchUpdated();
      go("approved");
      return;
    }

    if (form.id === "dispatch-form") {
      const checked = Array.from(form.querySelectorAll('input[name="dispatch-lot"]:checked')).map((el) => el.value);
      const errEl = document.querySelector("#disp-error");
      if (!checked.length) {
        errEl.textContent = "Selecciona al menos un lote con sello de inocuidad.";
        errEl.classList.remove("hidden");
        return;
      }
      const destFull = document.querySelector("#disp-shop").value;
      const destShort = destFull.split("·")[0].trim();
      const date = document.querySelector("#disp-date").value;
      const route = document.querySelector("#disp-route").value;

      let totalCount = 0;
      checked.forEach((code) => {
        const lot = state.lots.find((l) => l.code === code);
        if (lot) {
          totalCount += Number(lot.count);
          lot.status = "Despacho programado";
          lot.tone = "green";
          lot.tag = `${route} · ${date}`;
        }
        syncShopLotStatus(code, "Despacho programado", "green");
      });

      state.lastDispatch = {
        codes: checked,
        totalCount,
        shop: destShort,
        date,
        route,
        createdAt: nowDateLabel(),
        step: 1,
      };
      touchUpdated();
      go("dispatched");
      return;
    }

    if (form.id === "quality-contact-form") {
      const to = document.querySelector("#qc-email").value.trim();
      const subject = document.querySelector("#qc-subject").value.trim();
      const attach = document.querySelector("#qc-attach").checked;
      state.quality.lastSent = {
        to,
        subject,
        date: nowDateLabel(),
        attachment: attach ? `Reporte de calidad ${state.quality.period.toLowerCase()}.pdf` : "Sin adjunto",
      };
      state.quality.sentHistory.unshift({ ...state.quality.lastSent, shop: state.quality.contactShop });
      touchUpdated();
      go("quality-sent");
      return;
    }

    if (form.id === "trace-search-form") {
      const query = document.querySelector("#trace-query").value.trim().toUpperCase();
      if (state.trace.containers[query]) {
        state.trace.selectedId = query;
        state.trace.notFoundQuery = "";
        state.trace.historyFilter = "Todos";
        state.trace.historyPage = 1;
        go("trace-detail");
      } else {
        state.trace.notFoundQuery = query;
        go("trace", false);
      }
      return;
    }

    if (form.id === "retire-container-form") {
      const reason = form.querySelector('input[name="retire-reason"]:checked')?.value || "vida útil cumplida";
      const c = state.trace.containers[state.trace.selectedId];
      if (c) {
        const timeStr = `${nowTime()} h`;
        c.status = "Retirado";
        c.tone = "neutral";
        c.retireReason = reason;
        c.retireDate = nowDateFull();
        c.retireTime = timeStr;
        c.location = "Planta";
        c.locationSub = "Reciclado final";
        c.timeline.unshift({
          title: `Retirado / Reciclado final (${reason})`,
          date: nowDateLabel(),
          done: true,
        });
        c.history.unshift({
          date: `${nowDateShort()} ${nowTime()}`,
          event: "Retiro",
          category: "Lavados",
          place: state.plant.name,
          lot: "Reciclado final",
        });
        touchUpdated();
      }
      closeModal();
      go("trace-detail", false);
      notify(`Envase ${c.id} retirado de circulación.`);
      return;
    }

    if (form.id === "municipal-report-form") {
      const district = document.querySelector("#rep-district").value;
      const range = document.querySelector("#rep-range").value;
      state.reports.district = district;
      state.reports.range = range;
      const shortRange = range.replace("Trimestral ", "").replace("jul-sep", "Jul-Sep").replace("abr-jun", "Abr-Jun");
      const exists = state.reports.generated.some((g) => g.district === district && g.range === shortRange);
      if (!exists) {
        state.reports.generated.unshift({
          district,
          range: shortRange,
          fullRange: range,
          date: nowDateFull(),
        });
      }
      touchUpdated();
      go("report-detail");
      return;
    }

    if (form.id === "schedule-report-form") {
      const email = document.querySelector("#sched-email").value.trim();
      const freq = document.querySelector("#sched-freq").value;
      const time = document.querySelector("#sched-time").value;
      const format = document.querySelector("#sched-format").value;
      state.reports.autoSends.push({
        id: `as-${Date.now()}`,
        recipient: email,
        freq,
        time,
        format,
        status: "Nuevo",
        tone: "green",
      });
      state.reports.scheduledNotice = true;
      state.reports.scheduledText = `El reporte en ${format} se enviará a ${email} (${freq.toLowerCase()}) a las ${time}.`;
      touchUpdated();
      closeModal();
      go("reports");
      return;
    }

    if (form.id === "profile-edit-form") {
      const newName = document.querySelector("#prof-name").value.trim();
      const newAddress = document.querySelector("#prof-address").value.trim();
      const newEmail = document.querySelector("#prof-email").value.trim();
      if (newName) state.plant.name = newName;
      if (newAddress) {
        state.plant.address = newAddress;
        state.plant.shortAddress = newAddress;
      }
      if (newEmail) state.plant.email = newEmail;
      state.plant.editingProfile = false;
      touchUpdated();
      go("profile", false);
      notify("Datos de la planta actualizados.");
      return;
    }

    if (form.id === "team-modal-form") {
      const name = document.querySelector("#team-name").value.trim();
      const role = document.querySelector("#team-role").value;
      if (name) {
        state.plant.team.push({ name, role });
        touchUpdated();
        closeModal();
        go("profile", false);
        notify(`${name} se agregó al equipo de planta.`);
      }
      return;
    }

    if (form.id === "support-modal-form") {
      const subject = document.querySelector("#sup-subject").value;
      const message = document.querySelector("#sup-msg").value.trim();
      const id = `TKT-2026-${String(state.nextTicketNumber).padStart(4, "0")}`;
      state.nextTicketNumber += 1;
      state.help.tickets.unshift({ id, subject, message, createdAt: nowDateLabel() });
      touchUpdated();
      closeModal();
      go("help", false);
      notify(`Consulta ${id} enviada. Responderemos dentro de un día hábil.`);
    }
  });

  // ============================================================
  // EVENTOS DE ENTRADA Y CAMBIO (INPUT / CHANGE)
  // ============================================================
  document.addEventListener("input", (event) => {
    const t = event.target;
    t.classList?.remove("input-invalid");

    if (t.id === "lot-search") {
      state.receptionSearch = t.value;
      const filtered = getFilteredReceptionLots();
      const rowsEl = document.querySelector("#lot-rows");
      const summaryEl = document.querySelector("#table-summary");
      if (rowsEl) rowsEl.innerHTML = lotRows(filtered);
      if (summaryEl) {
        const total = filtered.reduce((sum, l) => sum + Number(l.count), 0);
        summaryEl.textContent = `Mostrando ${filtered.length} lotes · Total filtrado: ${total.toLocaleString("en-US")} envases`;
      }
      return;
    }

    if (t.id === "shop-search") {
      state.shops.search = t.value;
      const q = t.value.trim().toLowerCase();
      const filtered = state.shops.items.filter((s) => !q || `${s.name} ${s.zone} ${s.certStatus}`.toLowerCase().includes(q));
      const rowsEl = document.querySelector("#shop-rows");
      if (rowsEl) rowsEl.innerHTML = shopTableRows(filtered);
      return;
    }

    if (t.id === "help-search") {
      state.help.query = t.value;
      const listEl = document.querySelector("#faq-list");
      if (!listEl) return;
      const q = t.value.trim().toLowerCase();
      const filtered = state.help.faqs.filter((f) => {
        const catOk = q ? true : f.category === state.help.category;
        return catOk && (!q || `${f.q} ${f.a}`.toLowerCase().includes(q));
      });
      listEl.innerHTML = filtered.length
        ? filtered.map((f, idx) => `<details ${idx === 0 ? "open" : ""}><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("")
        : `<article class="card"><p>No encontramos resultados para “${esc(t.value)}”. Prueba con otra palabra o contacta a soporte.</p></article>`;
    }
  });

  function updateDispatchSummaryLive() {
    const form = document.querySelector("#dispatch-form");
    const summary = document.querySelector("#dispatch-summary");
    if (!form || !summary) return;
    const checked = Array.from(form.querySelectorAll('input[name="dispatch-lot"]:checked')).map((el) => el.value);
    state.dispatchSelection.selectedCodes = checked;
    const dest = document.querySelector("#disp-shop")?.value || state.dispatchSelection.shop;
    state.dispatchSelection.shop = dest;
    const objs = state.lots.filter((l) => checked.includes(l.code));
    const total = objs.reduce((sum, l) => sum + Number(l.count), 0);
    summary.innerHTML = `<h3>Resumen</h3>${detailRows([
      ["Envases a despachar", String(total)],
      ["Lotes", String(objs.length)],
      ["Destino", esc(dest.split("·")[0].trim())],
      ["Estado de los envases", objs.length ? "Limpio, listo para despacho" : "Selecciona al menos un lote"],
    ])}`;
  }

  document.addEventListener("change", (event) => {
    const t = event.target;

    if (t.matches('input[type="radio"]')) {
      const group = t.closest("fieldset");
      group?.querySelectorAll(".radio-option").forEach((label) => {
        label.classList.toggle("selected", label.contains(t));
      });
      return;
    }

    if (t.id === "reception-period") {
      state.receptionPeriod = t.value;
      go("reception", false);
      return;
    }

    if (t.id === "tech-lot-select") {
      state.selectedTechnicalLot = t.value;
      go("technical", false);
      return;
    }

    if (t.name === "dispatch-lot") {
      t.closest(".lot-check-item")?.classList.toggle("checked", t.checked);
      updateDispatchSummaryLive();
      return;
    }

    if (t.id === "disp-shop") {
      updateDispatchSummaryLive();
      return;
    }

    if (t.id === "quality-shop") {
      state.quality.selectedShop = t.value;
      go("quality", false);
      return;
    }

    if (t.id === "quality-period") {
      state.quality.period = t.value;
      go("quality", false);
      notify(`Mostrando datos de ${t.value}.`);
      return;
    }

    if (t.id === "cert-period") {
      state.certificates.period = t.value;
      go("certificates", false);
      return;
    }

    if (t.dataset.toggleNotif) {
      state.plant.notifications[t.dataset.toggleNotif] = t.checked;
      touchUpdated();
      notify("Preferencia de notificación guardada.");
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeModal();
      setSidebarOpen(false);
    }
  });

  window.addEventListener("hashchange", () => {
    const hashRoute = window.location.hash.replace("#", "");
    if (hashRoute && hashRoute !== state.route) {
      go(hashRoute, false);
    }
  });

  window.matchMedia("(min-width: 961px)").addEventListener("change", (e) => {
    if (e.matches) setSidebarOpen(false);
  });

  // ============================================================
  // ARRANQUE INICIAL
  // ============================================================
  const initialHash = window.location.hash.replace("#", "");
  if (state.loggedIn) {
    go(routes[initialHash] && initialHash !== "login" ? initialHash : state.route !== "login" ? state.route : "dashboard", false);
  } else {
    renderLogin();
  }
})();
