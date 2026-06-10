type TipoIva =
  | "general"
  | "reducido"
  | "superreducidoA"
  | "superreducidoB"
  | "superreducidoC"
  | "sinIva";

interface Producto {
  nombre: string;
  precio: number;
  tipoIva: TipoIva;
}

interface LineaTicket {
  producto: Producto;
  cantidad: number;
}

interface ResultadoLineaTicket {
  nombre: string;
  cantidad: number;
  precionSinIva: number;
  tipoIva: TipoIva;
  precioConIva: number;
}

interface ResultadoTotalTicket {
  totalSinIva: number;
  totalConIva: number;
  totalIva: number;
}

interface TotalPorTipoIva {
  tipoIva: TipoIva;
  cuantia: number;
}

interface TicketFinal {
  lineas: ResultadoLineaTicket[];
  total: ResultadoTotalTicket;
  desgloseIva: TotalPorTipoIva[];
}

const tipoIvaPorcentajes: Record<TipoIva, number> = {
  general: 21,
  reducido: 10,
  superreducidoA: 5,
  superreducidoB: 4,
  superreducidoC: 0,
  sinIva: 0,
};

const calcularPrecioConIva = (precio: number, tipoIva: TipoIva): number => {
  const porcentaje = tipoIvaPorcentajes[tipoIva];
  return parseFloat((precio * (1 + porcentaje / 100)).toFixed(2));
};

const calculaTicket = (lineasTicket: LineaTicket[]): TicketFinal => {
  const desgloseInicial: Record<TipoIva, number> = {
    general: 0,
    reducido: 0,
    superreducidoA: 0,
    superreducidoB: 0,
    superreducidoC: 0,
    sinIva: 0,
  };

  const resultadoReducido = lineasTicket.reduce(
    (acum, linea) => {
      const { producto, cantidad } = linea;
      const { nombre, precio, tipoIva } = producto;

      const precioSinIvaTotal = precio * cantidad;
      const precioConIvaUnitario = calcularPrecioConIva(precio, tipoIva);
      const precioConIvaTotal = parseFloat(
        (precioConIvaUnitario * cantidad).toFixed(2)
      );
      const iva = precioConIvaTotal - precioSinIvaTotal;

      acum.lineas.push({
        nombre,
        cantidad,
        precionSinIva: parseFloat(precioSinIvaTotal.toFixed(2)),
        tipoIva,
        precioConIva: precioConIvaTotal,
      });

      acum.total.totalSinIva += precioSinIvaTotal;
      acum.total.totalConIva += precioConIvaTotal;
      acum.total.totalIva += iva;

      acum.desglose[tipoIva] += iva;

      return acum;
    },
    {
      lineas: [] as ResultadoLineaTicket[],
      total: {
        totalSinIva: 0,
        totalConIva: 0,
        totalIva: 0,
      },
      desglose: { ...desgloseInicial },
    }
  );

  return {
    lineas: resultadoReducido.lineas,
    total: {
      totalSinIva: parseFloat(resultadoReducido.total.totalSinIva.toFixed(2)),
      totalConIva: parseFloat(resultadoReducido.total.totalConIva.toFixed(2)),
      totalIva: parseFloat(resultadoReducido.total.totalIva.toFixed(2)),
    },
    desgloseIva: Object.entries(resultadoReducido.desglose).map(
      ([tipoIva, cuantia]) => ({
        tipoIva: tipoIva as TipoIva,
        cuantia: parseFloat(cuantia.toFixed(2)),
      })
    ),
  };
};

const productos: LineaTicket[] = [
  {
    producto: {
      nombre: "Legumbres",
      precio: 2,
      tipoIva: "general",
    },
    cantidad: 2,
  },
  {
    producto: {
      nombre: "Perfume",
      precio: 20,
      tipoIva: "general",
    },
    cantidad: 3,
  },
  {
    producto: {
      nombre: "Leche",
      precio: 1,
      tipoIva: "superreducidoC",
    },
    cantidad: 6,
  },
  {
    producto: {
      nombre: "Lasaña",
      precio: 5,
      tipoIva: "superreducidoA",
    },
    cantidad: 1,
  },
];

const ticket = calculaTicket(productos);

console.log("=== TICKET DE COMPRA ===\n");

ticket.lineas.forEach((linea) => {
  console.log(
    `${linea.cantidad}x ${linea.nombre.padEnd(
      15
    )} | Precio sin IVA: ${linea.precionSinIva.toFixed(2)} € | IVA: ${
      linea.tipoIva
    } | Con IVA: ${linea.precioConIva.toFixed(2)} €`
  );
});

console.log("\n--- Totales ---");
console.log(`Total sin IVA: ${ticket.total.totalSinIva.toFixed(2)} €`);
console.log(`Total IVA:     ${ticket.total.totalIva.toFixed(2)} €`);
console.log(`Total con IVA: ${ticket.total.totalConIva.toFixed(2)} €`);

console.log("\n--- Desglose IVA ---");
ticket.desgloseIva.forEach((d) => {
  if (d.cuantia > 0) {
    console.log(`${d.tipoIva.padEnd(15)}: ${d.cuantia.toFixed(2)} €`);
  }
});
