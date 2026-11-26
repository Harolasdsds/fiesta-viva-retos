// Pruebas del cotizador · ejecutar con: node pruebas/cotizador.test.js

const assert = require("node:assert/strict");

const {
    TARIFAS,
    validarDatos,
    calcularCotizacion,
    formatearSoles,
    crearMensajeWhatsApp,
    crearUrlWhatsApp
} = require("../js/cotizador.js");

const HOY = new Date(2026, 10, 23);

const base = {
    nombre: "Ana Torres",
    correo: "ana@correo.com",
    tipo: "cumpleanos",
    fecha: "2026-12-18",
    invitados: "50",
    paquete: "clasico",
    extras: []
};

let superadas = 0;
let fallidas = 0;

function prueba(nombre, fn) {
    try {
        fn();
        superadas++;
        console.log(`✔ ${nombre}`);
    } catch (error) {
        fallidas++;
        console.error(`✘ ${nombre}`);
        console.error(`  ${error.message}`);
    }
}

// =========================================================
// 10 PRUEBAS ORIGINALES
// =========================================================

prueba("01. Datos correctos: sin errores", () => {
    assert.deepEqual(validarDatos(base, HOY), {});
});

prueba("02. Nombre corto y correo inválido", () => {
    const errores = validarDatos({
        ...base,
        nombre: " Al ",
        correo: "ana@correo"
    }, HOY);

    assert.ok(errores.nombre && errores.correo);
});

prueba("03. Tipo de evento no seleccionado", () => {
    assert.ok(validarDatos({
        ...base,
        tipo: ""
    }, HOY).tipo);
});

prueba("04. Fecha con menos de 15 días de anticipación", () => {
    assert.ok(validarDatos({
        ...base,
        fecha: "2026-12-07"
    }, HOY).fecha);

    assert.ok(!validarDatos({
        ...base,
        fecha: "2026-12-08"
    }, HOY).fecha);
});

prueba("05. Fecha inexistente (30 de febrero)", () => {
    assert.ok(validarDatos({
        ...base,
        fecha: "2027-02-30"
    }, HOY).fecha);
});

prueba("06. Invitados fuera de rango o decimales", () => {
    for (const valor of [
        "19", "501", "45.5", "", "abc"
    ]) {
        assert.ok(validarDatos({
            ...base,
            invitados: valor
        }, HOY).invitados, valor);
    }

    for (const valor of ["20", "500"]) {
        assert.ok(!validarDatos({
            ...base,
            invitados: valor
        }, HOY).invitados, valor);
    }
});

prueba("07. Viernes: Clásico, 50 invitados, sin extras", () => {
    const cotizacion = calcularCotizacion(base);

    assert.equal(cotizacion.subtotal, 3500);
    assert.equal(cotizacion.igv, 630);
    assert.equal(cotizacion.total, 4130);
    assert.equal(cotizacion.esSabado, false);
});

prueba("08. Sábado: Premium, 120 invitados, DJ y fotografía", () => {
    const cotizacion = calcularCotizacion({
        ...base,
        fecha: "2026-12-19",
        invitados: "120",
        paquete: "premium",
        extras: ["dj", "foto"]
    });

    assert.equal(cotizacion.subtotal, 16830);
    assert.equal(cotizacion.igv, 3029.4);
    assert.equal(cotizacion.total, 19859.4);
    assert.equal(cotizacion.detalle.length, 4);
});

prueba("09. Extras desconocidos se ignoran", () => {
    const cotizacion = calcularCotizacion({
        ...base,
        extras: ["dj", "fuegosArtificiales"]
    });

    assert.equal(cotizacion.subtotal, 4400);
});

prueba("10. Formato de moneda peruana", () => {
    assert.match(
        formatearSoles(19859.4),
        /^S\/\s?19,859\.40$/
    );
});

// =========================================================
// RETO 1: VALIDACIONES Y SEGURIDAD
// =========================================================

prueba("11. Invitados con notación exponencial 1e2 se rechazan", () => {
    assert.ok(validarDatos({
        ...base,
        invitados: "1e2"
    }, HOY).invitados);
});

prueba("12. Invitados en hexadecimal 0x20 se rechazan", () => {
    assert.ok(validarDatos({
        ...base,
        invitados: "0x20"
    }, HOY).invitados);
});

prueba("13. Invitados con cero inicial 050 se rechazan", () => {
    assert.ok(validarDatos({
        ...base,
        invitados: "050"
    }, HOY).invitados);
});

prueba("14. Invitados con signo +50 se rechazan", () => {
    assert.ok(validarDatos({
        ...base,
        invitados: "+50"
    }, HOY).invitados);
});

prueba("15. Invitados decimales 20.0 se rechazan", () => {
    assert.ok(validarDatos({
        ...base,
        invitados: "20.0"
    }, HOY).invitados);
});

prueba("16. Invitados con espacios externos se aceptan", () => {
    assert.deepEqual(
        validarDatos({
            ...base,
            invitados: " 50 "
        }, HOY),
        {}
    );

    assert.equal(
        calcularCotizacion({
            ...base,
            invitados: " 50 "
        }).total,
        4130
    );
});

prueba("17. Los adicionales repetidos se cuentan una sola vez", () => {
    const cotizacion = calcularCotizacion({
        ...base,
        extras: ["dj", "dj"]
    });

    assert.equal(cotizacion.subtotal, 4400);

    assert.equal(
        cotizacion.detalle.filter(
            fila => fila.concepto === "DJ y sonido"
        ).length,
        1
    );
});

prueba("18. Claves heredadas o desconocidas se ignoran", () => {
    const cotizacion = calcularCotizacion({
        ...base,
        extras: ["toString", "constructor"]
    });

    assert.equal(cotizacion.subtotal, 3500);
    assert.ok(Number.isFinite(cotizacion.total));
});

prueba("19. El paquete constructor se rechaza", () => {
    assert.ok(validarDatos({
        ...base,
        paquete: "constructor"
    }, HOY).paquete);
});

prueba("20. El tipo de evento toString se rechaza", () => {
    assert.ok(validarDatos({
        ...base,
        tipo: "toString"
    }, HOY).tipo);
});

prueba("21. Límite de 18 meses: 23/05/2028 válido y 24/05/2028 inválido", () => {
    assert.ok(!validarDatos({
        ...base,
        fecha: "2028-05-23"
    }, HOY).fecha);

    assert.ok(validarDatos({
        ...base,
        fecha: "2028-05-24"
    }, HOY).fecha);
});

prueba("22. Nombres: números y menos de 3 letras se rechazan; tildes se aceptan", () => {
    assert.ok(validarDatos({
        ...base,
        nombre: "123"
    }, HOY).nombre);

    assert.ok(validarDatos({
        ...base,
        nombre: "Al"
    }, HOY).nombre);

    assert.ok(!validarDatos({
        ...base,
        nombre: "José Ñandú"
    }, HOY).nombre);
});

prueba("23. Correo con puntos consecutivos se rechaza", () => {
    assert.ok(validarDatos({
        ...base,
        correo: "ana@correo..com"
    }, HOY).correo);
});

// =========================================================
// RETO 2: ADICIONAL BARRA DE COCTELES
// =========================================================

prueba("24. Barra de cocteles cuesta S/ 1 100", () => {
    assert.equal(TARIFAS.extras.barra.precio, 1100);

    const cotizacion = calcularCotizacion({
        ...base,
        extras: ["barra"]
    });

    assert.equal(cotizacion.subtotal, 4600);
    assert.equal(cotizacion.igv, 828);
    assert.equal(cotizacion.total, 5428);
});

prueba("25. Esencial, 100 invitados, sábado, barra y postres", () => {
    const cotizacion = calcularCotizacion({
        ...base,
        fecha: "2026-12-19",
        invitados: "100",
        paquete: "esencial",
        extras: ["barra", "postres"]
    });

    assert.equal(cotizacion.subtotal, 6985);
    assert.equal(cotizacion.igv, 1257.3);
    assert.equal(cotizacion.total, 8242.3);
});

prueba("26. TARIFAS contiene seis adicionales en el orden previsto", () => {
    assert.equal(Object.keys(TARIFAS.extras).length, 6);

    assert.deepEqual(
        Object.keys(TARIFAS.extras),
        ["dj", "foto", "horaLoca", "animacion", "postres", "barra"]
    );
});

// =========================================================
// RETO 3: DESCUENTO POR VOLUMEN
// =========================================================

prueba("27. Clásico con 199 invitados no recibe descuento", () => {
    const cotizacion = calcularCotizacion({
        ...base,
        invitados: "199"
    });

    assert.equal(cotizacion.descuento, 0);
    assert.equal(cotizacion.subtotal, 13930);
    assert.equal(cotizacion.igv, 2507.4);
    assert.equal(cotizacion.total, 16437.4);
});

prueba("28. Clásico con 200 invitados recibe descuento de S/ 700", () => {
    const cotizacion = calcularCotizacion({
        ...base,
        invitados: "200"
    });

    assert.equal(cotizacion.descuento, 700);
    assert.equal(cotizacion.subtotal, 13300);
    assert.equal(cotizacion.igv, 2394);
    assert.equal(cotizacion.total, 15694);

    assert.ok(cotizacion.detalle.some(
        fila =>
            fila.concepto.includes("Descuento") &&
            fila.monto === -700
    ));
});

prueba("29. Premium, 200 invitados, sábado y DJ", () => {
    const cotizacion = calcularCotizacion({
        ...base,
        fecha: "2026-12-19",
        invitados: "200",
        paquete: "premium",
        extras: ["dj"]
    });

    assert.equal(cotizacion.descuento, 1100);
    assert.equal(cotizacion.recargo, 2180);
    assert.equal(cotizacion.subtotal, 23980);
    assert.equal(cotizacion.igv, 4316.4);
    assert.equal(cotizacion.total, 28296.4);
});

prueba("30. Esencial, 500 invitados aplica descuento de S/ 1 125", () => {
    const cotizacion = calcularCotizacion({
        ...base,
        invitados: "500",
        paquete: "esencial"
    });

    assert.equal(cotizacion.descuento, 1125);
    assert.equal(cotizacion.subtotal, 21375);
    assert.equal(cotizacion.igv, 3847.5);
    assert.equal(cotizacion.total, 25222.5);
});

prueba("31. Esencial, 20 invitados no recibe descuento", () => {
    const cotizacion = calcularCotizacion({
        ...base,
        invitados: "20",
        paquete: "esencial"
    });

    assert.equal(cotizacion.descuento, 0);
    assert.equal(cotizacion.total, 1062);
});

// =========================================================
// RETO 6: WHATSAPP
// =========================================================

prueba("32. Mensaje de WhatsApp sin correo electrónico", () => {
    const datos = {
        ...base,
        tipo: "boda",
        fecha: "2026-12-19",
        invitados: "120",
        paquete: "premium",
        extras: ["dj", "foto"]
    };

    const cotizacion = calcularCotizacion(datos);

    const mensaje = crearMensajeWhatsApp(
        datos,
        cotizacion
    );

    assert.ok(mensaje.includes(
        "Hola, soy Ana Torres. Quiero confirmar mi cotización en Fiesta Viva."
    ));

    assert.ok(mensaje.includes(
        "Evento: Boda · Fecha: 19/12/2026 · Invitados: 120 · Paquete: Premium"
    ));

    assert.ok(mensaje.includes(
        "DJ y sonido, Fotografía y video"
    ));

    assert.ok(
        mensaje.includes("Total referencial: S/") &&
        mensaje.includes("19,859.40")
    );

    assert.ok(!mensaje.includes("ana@correo.com"));
});

prueba("33. URL de WhatsApp codifica caracteres especiales", () => {
    const datos = {
        ...base,
        nombre: "Ana & Luis #1?",
        fecha: "2026-12-19",
        invitados: "120",
        paquete: "premium",
        extras: ["dj", "foto"]
    };

    const cotizacion = calcularCotizacion(datos);

    const url = crearUrlWhatsApp(
        datos,
        cotizacion
    );

    const textoCodificado =
        new URL(url).searchParams.get("text");

    assert.ok(url.startsWith(
        `https://wa.me/${TARIFAS.whatsappNumero}?`
    ));

    assert.equal(
        textoCodificado,
        crearMensajeWhatsApp(datos, cotizacion)
    );

    assert.ok(url.includes("%26"));
    assert.ok(url.includes("%23"));
    assert.ok(url.includes("%3F"));
});

console.log(
    `\nResultado: ${superadas} pruebas superadas y ${fallidas} fallidas.`
);

if (fallidas > 0) {
    process.exitCode = 1;
}