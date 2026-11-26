// =========================================================
// Fiesta Viva · cotizador.js
// Reglas de negocio puras: no manipula el DOM.
// =========================================================

const TARIFAS = {
    tipos: {
        cumpleanos: "Cumpleaños",
        boda: "Boda",
        quinceanero: "Quinceañero",
        babyshower: "Baby shower",
        corporativo: "Evento corporativo",
        infantil: "Fiesta infantil"
    },

    paquetes: {
        esencial: { nombre: "Esencial", precio: 45 },
        clasico: { nombre: "Clásico", precio: 70 },
        premium: { nombre: "Premium", precio: 110 }
    },

    extras: {
        dj: { nombre: "DJ y sonido", precio: 900 },
        foto: { nombre: "Fotografía y video", precio: 1200 },
        horaLoca: { nombre: "Hora loca", precio: 650 },
        animacion: { nombre: "Animación infantil", precio: 500 },
        postres: { nombre: "Mesa de postres", precio: 750 },
        barra: { nombre: "Barra de cocteles", precio: 1100 }
    },

    minInvitados: 20,
    maxInvitados: 500,
    diasAnticipacion: 15,
    maxMesesAnticipacion: 18,

    recargoSabado: 0.10,

    descuentoVolumen: {
        porcentaje: 0.05,
        minInvitados: 200
    },

    igv: 0.18,

    // Número ficticio para el laboratorio.
    whatsappNumero: "51900000000"
};

// =========================================================
// CONSTANTES Y FUNCIONES AUXILIARES
// =========================================================

const PATRON_CORREO =
    /^[A-Z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[A-Z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?\.)+[A-Z]{2,63}$/i;

function tieneClave(objeto, clave) {
    return Object.prototype.hasOwnProperty.call(
        objeto,
        clave
    );
}

function redondear(valor) {
    return Math.round(
        (valor + Number.EPSILON) * 100
    ) / 100;
}

// =========================================================
// MANEJO DE FECHAS
// =========================================================

function leerFecha(texto) {

    if (
        typeof texto !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(texto)
    ) {
        return null;
    }

    const [anio, mes, dia] = texto.split("-").map(Number);

    const fecha = new Date(anio, mes - 1, dia);

    if (
        fecha.getFullYear() !== anio ||
        fecha.getMonth() !== mes - 1 ||
        fecha.getDate() !== dia
    ) {
        return null;
    }

    fecha.setHours(0, 0, 0, 0);

    return fecha;
}

function normalizarFecha(fecha) {

    const copia = new Date(
        fecha.getFullYear(),
        fecha.getMonth(),
        fecha.getDate()
    );

    copia.setHours(0, 0, 0, 0);

    return copia;
}

function diasEntre(desde, hasta) {

    const inicio = normalizarFecha(desde);
    const final = normalizarFecha(hasta);

    return Math.round(
        (final - inicio) / 86400000
    );
}

// Suma meses sin desbordar el día.
function sumarMeses(fecha, cantidad) {

    const anioDestino = fecha.getFullYear();
    const mesDestino = fecha.getMonth() + cantidad;

    const ultimoDia = new Date(
        anioDestino,
        mesDestino + 1,
        0
    ).getDate();

    const dia = Math.min(
        fecha.getDate(),
        ultimoDia
    );

    return new Date(
        anioDestino,
        mesDestino,
        dia
    );
}

// =========================================================
// VALIDACIÓN ESTRICTA DE INVITADOS
// =========================================================

function obtenerInvitados(datos) {

    const texto = String(
        datos.invitados ?? ""
    ).trim();

    // Solo acepta cifras decimales.
    // Rechaza exponentes, hexadecimal, signos y ceros iniciales.

    if (!/^(?:0|[1-9]\d*)$/.test(texto)) {
        return null;
    }

    const invitados = Number(texto);

    if (
        !Number.isSafeInteger(invitados) ||
        invitados < TARIFAS.minInvitados ||
        invitados > TARIFAS.maxInvitados
    ) {
        return null;
    }

    return invitados;
}

// =========================================================
// VALIDACIÓN DE DATOS
// =========================================================

function validarDatos(datos, hoy = new Date()) {

    const errores = {};

    const entrada =
        datos && typeof datos === "object"
            ? datos
            : {};

    const nombre = String(
        entrada.nombre ?? ""
    ).trim();

    const correo = String(
        entrada.correo ?? ""
    ).trim();

    // Cuenta letras Unicode, incluidas tildes y ñ.
    const cantidadLetras = [...nombre].filter(
        caracter => /\p{L}/u.test(caracter)
    ).length;

    // NOMBRE
    if (cantidadLetras < 3) {

        errores.nombre =
            "Escribe un nombre con al menos 3 letras.";
    }

    // CORREO
    if (!PATRON_CORREO.test(correo)) {

        errores.correo =
            "Escribe un correo válido, por ejemplo ana@correo.com.";
    }

    // TIPO DE EVENTO
    if (
        typeof entrada.tipo !== "string" ||
        !tieneClave(TARIFAS.tipos, entrada.tipo)
    ) {

        errores.tipo =
            "Selecciona un tipo de evento válido.";
    }

    // FECHA
    const fecha = leerFecha(entrada.fecha);

    if (!fecha) {

        errores.fecha =
            "Selecciona una fecha existente para el evento.";

    } else {

        const fechaHoy = normalizarFecha(hoy);

        const fechaMaxima = sumarMeses(
            fechaHoy,
            TARIFAS.maxMesesAnticipacion
        );

        if (
            diasEntre(fechaHoy, fecha) <
            TARIFAS.diasAnticipacion
        ) {

            errores.fecha =
                "Reservamos con al menos 15 días de anticipación.";

        } else if (fecha > fechaMaxima) {

            errores.fecha =
                "La fecha no puede superar los 18 meses de anticipación.";
        }
    }

    // INVITADOS
    if (obtenerInvitados(entrada) === null) {

        errores.invitados =
            "Ingresa un número decimal entero entre 20 y 500, sin signos ni ceros iniciales.";
    }

    // PAQUETE
    if (
        typeof entrada.paquete !== "string" ||
        !tieneClave(TARIFAS.paquetes, entrada.paquete)
    ) {

        errores.paquete =
            "Selecciona un paquete válido.";
    }

    return errores;
}

// =========================================================
// CÁLCULO DE COTIZACIÓN
// =========================================================

function calcularCotizacion(datos) {

    if (!datos || typeof datos !== "object") {

        throw new TypeError(
            "Debes proporcionar los datos de la cotización."
        );
    }

    // Comprobar paquete.
    if (
        typeof datos.paquete !== "string" ||
        !tieneClave(TARIFAS.paquetes, datos.paquete)
    ) {

        throw new TypeError(
            "El paquete indicado no existe."
        );
    }

    // Comprobar invitados.
    const invitados = obtenerInvitados(datos);

    if (invitados === null) {

        throw new TypeError(
            "La cantidad de invitados no es válida."
        );
    }

    const paquete = TARIFAS.paquetes[datos.paquete];

    // PRECIO BASE
    const base = paquete.precio * invitados;

    // =====================================================
    // DESCUENTO POR VOLUMEN
    // =====================================================

    const aplicaDescuento =
        invitados >= TARIFAS.descuentoVolumen.minInvitados;

    const descuento = aplicaDescuento
        ? redondear(
            base * TARIFAS.descuentoVolumen.porcentaje
        )
        : 0;

    const detalle = [
        {
            concepto:
                `Paquete ${paquete.nombre} x ${invitados} invitados`,
            monto: base
        }
    ];

    // Mostrar descuento como monto negativo.
    if (descuento > 0) {

        detalle.push({
            concepto:
                `Descuento por volumen (${TARIFAS.descuentoVolumen.porcentaje * 100} %)`,
            monto: -descuento
        });
    }

    // =====================================================
    // ADICIONALES SIN DUPLICADOS
    // =====================================================

    let montoExtras = 0;

    const extrasSeleccionados = Array.isArray(datos.extras)
        ? [...new Set(datos.extras)]
        : [];

    for (const clave of extrasSeleccionados) {

        if (
            typeof clave !== "string" ||
            !tieneClave(TARIFAS.extras, clave)
        ) {
            continue;
        }

        const extra = TARIFAS.extras[clave];

        montoExtras += extra.precio;

        detalle.push({
            concepto: extra.nombre,
            monto: extra.precio
        });
    }

    // =====================================================
    // RECARGO POR SÁBADO
    // =====================================================

    const fecha = leerFecha(datos.fecha);

    const esSabado =
        fecha !== null && fecha.getDay() === 6;

    const baseConDescuento = base - descuento;

    const recargo = esSabado
        ? redondear(
            (baseConDescuento + montoExtras) *
            TARIFAS.recargoSabado
        )
        : 0;

    if (recargo > 0) {

        detalle.push({
            concepto:
                `Recargo por sábado (${TARIFAS.recargoSabado * 100} %)`,
            monto: recargo
        });
    }

    // =====================================================
    // SUBTOTAL E IGV
    // =====================================================

    const subtotal = redondear(
        baseConDescuento + montoExtras + recargo
    );

    const igv = redondear(
        subtotal * TARIFAS.igv
    );

    const total = redondear(
        subtotal + igv
    );

    // RESULTADO
    return {

        tipo: tieneClave(TARIFAS.tipos, datos.tipo)
            ? TARIFAS.tipos[datos.tipo]
            : "Evento",

        paquete: paquete.nombre,

        invitados: invitados,

        detalle: detalle,

        base: base,

        descuento: descuento,

        montoExtras: montoExtras,

        recargo: recargo,

        subtotal: subtotal,

        igv: igv,

        total: total,

        esSabado: esSabado
    };
}

// =========================================================
// FORMATO DE MONEDA Y FECHA
// =========================================================

function formatearSoles(monto) {

    return new Intl.NumberFormat("es-PE", {
        style: "currency",
        currency: "PEN",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(monto);
}

function formatearFecha(fechaTexto) {

    const fecha = leerFecha(fechaTexto);

    if (!fecha) {
        return fechaTexto || "Sin fecha";
    }

    const dosDigitos = valor =>
        String(valor).padStart(2, "0");

    return `${dosDigitos(fecha.getDate())}/${dosDigitos(fecha.getMonth() + 1)}/${fecha.getFullYear()}`;
}

// =========================================================
// WHATSAPP: FUNCIONES PURAS
// =========================================================

function crearMensajeWhatsApp(datos, cotizacion) {

    const nombre = String(
        datos.nombre ?? ""
    ).trim();

    const paquete = TARIFAS.paquetes[datos.paquete];

    const extras = Array.isArray(datos.extras)
        ? [...new Set(datos.extras)]
            .filter(clave =>
                typeof clave === "string" &&
                tieneClave(TARIFAS.extras, clave)
            )
            .map(clave => TARIFAS.extras[clave].nombre)
        : [];

    return [

        `Hola, soy ${nombre}. Quiero confirmar mi cotización en Fiesta Viva.`,

        `Evento: ${cotizacion.tipo} · Fecha: ${formatearFecha(datos.fecha)} · Invitados: ${cotizacion.invitados} · Paquete: ${paquete.nombre}`,

        `Adicionales: ${extras.length ? extras.join(", ") : "Ninguno"}`,

        `Total referencial: ${formatearSoles(cotizacion.total)}`

    ].join("\n");
}

function crearUrlWhatsApp(datos, cotizacion) {

    const mensaje = crearMensajeWhatsApp(
        datos,
        cotizacion
    );

    return `https://wa.me/${TARIFAS.whatsappNumero}?text=${encodeURIComponent(mensaje)}`;
}

// =========================================================
// EXPORTACIÓN PARA NODE.JS
// =========================================================

if (
    typeof module !== "undefined" &&
    module.exports
) {

    module.exports = {

        TARIFAS,

        validarDatos,

        calcularCotizacion,

        formatearSoles,

        leerFecha,

        formatearFecha,

        crearMensajeWhatsApp,

        crearUrlWhatsApp
    };
}