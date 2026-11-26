// =========================================================
// Fiesta Viva · app.js
// Interfaz, accesibilidad y almacenamiento del cotizador.
// =========================================================

// ---------- 1. Menú responsive ----------

const botonMenu = document.querySelector(".menu-boton");
const menu = document.getElementById("menu-principal");

botonMenu.addEventListener("click", () => {
    const abierto = menu.classList.toggle("abierto");

    botonMenu.setAttribute("aria-expanded", String(abierto));

    botonMenu.querySelector(".visualmente-oculto").textContent =
        abierto ? "Cerrar menú" : "Abrir menú";
});

menu.addEventListener("click", (evento) => {
    if (evento.target.closest("a")) {
        menu.classList.remove("abierto");

        botonMenu.setAttribute("aria-expanded", "false");

        botonMenu.querySelector(".visualmente-oculto").textContent =
            "Abrir menú";
    }
});

// ---------- 2. Elementos del formulario ----------

const formulario = document.getElementById("form-cotizacion");
const resultado = document.getElementById("resultado");
const estadoTotal = document.getElementById("estado-total");

const listaExtras = document.getElementById("lista-extras");
const campoNotas = document.getElementById("notas");
const contadorNotas = document.getElementById("contador-notas");

const CAMPOS = [
    "nombre",
    "correo",
    "tipo",
    "fecha",
    "invitados"
];

const CLAVE_ALMACENAMIENTO = "fiestaViva.v1";

const MENSAJE_NEUTRO =
    "Completa los campos obligatorios para ver el precio.";

let seIntentoEnviar = false;
let temporizadorActualizacion = null;

// ---------- 3. Adicionales desde TARIFAS ----------

function generarListaExtras() {
    listaExtras.replaceChildren();

    for (const [clave, extra] of Object.entries(TARIFAS.extras)) {
        const etiqueta = document.createElement("label");

        etiqueta.className = "opcion";

        const casilla = document.createElement("input");

        casilla.type = "checkbox";
        casilla.name = "extras";
        casilla.value = clave;
        casilla.id = `extra-${clave}`;

        const texto = document.createTextNode(
            `${extra.nombre} (${formatearSoles(extra.precio)})`
        );

        etiqueta.append(casilla, texto);

        listaExtras.append(etiqueta);
    }
}

generarListaExtras();

// ---------- 4. Lectura del formulario ----------

function leerFormulario() {
    const datos = new FormData(formulario);

    return {
        nombre: datos.get("nombre") || "",
        correo: datos.get("correo") || "",
        tipo: datos.get("tipo") || "",
        fecha: datos.get("fecha") || "",
        invitados: datos.get("invitados") || "",
        paquete: datos.get("paquete") || "",
        extras: datos.getAll("extras"),
        notas: datos.get("notas") || ""
    };
}

// ---------- 5. Mensajes de validación ----------

function mostrarErrores(errores, enfocarPrimerError = false) {
    for (const campo of CAMPOS) {
        const entrada = document.getElementById(campo);

        const mensaje = document.getElementById(
            `error-${campo}`
        );

        const texto = errores[campo] || "";

        mensaje.textContent = texto;

        entrada.setAttribute(
            "aria-invalid",
            texto ? "true" : "false"
        );
    }

    if (errores.paquete) {
        const primerRadio = formulario.querySelector(
            'input[name="paquete"]'
        );

        primerRadio.setAttribute("aria-invalid", "true");
    } else {
        formulario
            .querySelectorAll('input[name="paquete"]')
            .forEach(radio => {
                radio.removeAttribute("aria-invalid");
            });
    }

    if (enfocarPrimerError) {
        const primero = CAMPOS.find(
            campo => errores[campo]
        );

        if (primero) {
            document.getElementById(primero).focus();
        } else if (errores.paquete) {
            formulario.querySelector(
                'input[name="paquete"]'
            ).focus();
        }
    }
}

// ---------- 6. Construcción segura del resumen ----------

function crear(etiqueta, clase, texto) {
    const nodo = document.createElement(etiqueta);

    if (clase) {
        nodo.className = clase;
    }

    if (texto !== undefined) {
        nodo.textContent = texto;
    }

    return nodo;
}

function mostrarResumen(datos, cotizacion) {
    const saludo = crear(
        "p",
        "",
        `Hola, ${datos.nombre.trim()}. Esta es tu cotización para: ${cotizacion.tipo}.`
    );

    const tabla = crear(
        "table",
        "resumen__tabla"
    );

    const cuerpo = document.createElement("tbody");

    const filas = [
        ...cotizacion.detalle.map(
            fila => [fila.concepto, fila.monto]
        ),
        ["Subtotal", cotizacion.subtotal],
        ["IGV (18 %)", cotizacion.igv]
    ];

    for (const [concepto, monto] of filas) {
        const fila = document.createElement("tr");

        const celdaConcepto = crear(
            "td",
            "",
            concepto
        );

        const celdaMonto = crear(
            "td",
            "",
            formatearSoles(monto)
        );

        fila.append(celdaConcepto, celdaMonto);

        cuerpo.append(fila);
    }

    tabla.append(cuerpo);

    const total = crear(
        "p",
        "resumen__total",
        `Total: ${formatearSoles(cotizacion.total)}`
    );

    const notaPrecio = crear(
        "p",
        "resumen__nota",
        "Precio referencial. Los paquetes se publican sin IGV; el IGV del 18 % se suma en esta cotización."
    );

    const elementos = [
        saludo,
        tabla,
        total,
        notaPrecio
    ];

    // NOTAS DEL CLIENTE: siempre como texto.
    const notas = String(datos.notas || "").trim();

    if (notas) {
        const tituloNotas = crear(
            "h4",
            "resumen__titulo-notas",
            "Tus notas"
        );

        const textoNotas = crear(
            "p",
            "resumen__notas",
            notas
        );

        elementos.push(
            tituloNotas,
            textoNotas
        );
    }

    // WHATSAPP
    const enlaceWhatsApp = crear(
        "a",
        "boton boton--ancho resumen__whatsapp",
        "Enviar por WhatsApp"
    );

    enlaceWhatsApp.href = crearUrlWhatsApp(
        datos,
        cotizacion
    );

    enlaceWhatsApp.target = "_blank";
    enlaceWhatsApp.rel = "noopener noreferrer";

    enlaceWhatsApp.setAttribute(
        "aria-label",
        "Enviar la cotización por WhatsApp. Se abrirá en una pestaña nueva."
    );

    elementos.push(enlaceWhatsApp);

    resultado.replaceChildren(...elementos);

    // Región de estado: únicamente anuncia el total.
    estadoTotal.textContent =
        `Total actualizado: ${formatearSoles(cotizacion.total)}`;
}

function mostrarMensajeNeutro() {
    resultado.replaceChildren(
        crear("p", "resumen__vacio", MENSAJE_NEUTRO)
    );

    estadoTotal.textContent = "";
}

// ---------- 7. Última selección en localStorage ----------

const panelGuardados = document.getElementById(
    "controles-guardados"
);

const botonUsarGuardado = document.getElementById(
    "usar-ultima-seleccion"
);

const botonBorrarGuardado = document.getElementById(
    "borrar-datos-guardados"
);

const estadoPreferencias = document.getElementById(
    "estado-preferencias"
);

function obtenerInvitadosGuardados(valor) {
    const texto = String(valor ?? "").trim();

    if (!/^(?:0|[1-9]\d*)$/.test(texto)) {
        return null;
    }

    const numero = Number(texto);

    if (
        !Number.isSafeInteger(numero) ||
        numero < TARIFAS.minInvitados ||
        numero > TARIFAS.maxInvitados
    ) {
        return null;
    }

    return String(numero);
}

function leerUltimaSeleccion() {
    try {
        const texto = window.localStorage.getItem(
            CLAVE_ALMACENAMIENTO
        );

        if (texto === null) {
            return {
                existe: false,
                datos: null
            };
        }

        const guardado = JSON.parse(texto);

        if (
            !guardado ||
            typeof guardado !== "object" ||
            Array.isArray(guardado)
        ) {
            return {
                existe: true,
                datos: null
            };
        }

        const datos = {};

        if (
            typeof guardado.tipo === "string" &&
            Object.prototype.hasOwnProperty.call(
                TARIFAS.tipos,
                guardado.tipo
            )
        ) {
            datos.tipo = guardado.tipo;
        }

        if (
            typeof guardado.paquete === "string" &&
            Object.prototype.hasOwnProperty.call(
                TARIFAS.paquetes,
                guardado.paquete
            )
        ) {
            datos.paquete = guardado.paquete;
        }

        if (Array.isArray(guardado.extras)) {
            datos.extras = [...new Set(guardado.extras)]
                .filter(clave =>
                    typeof clave === "string" &&
                    Object.prototype.hasOwnProperty.call(
                        TARIFAS.extras,
                        clave
                    )
                );
        }

        const invitados = obtenerInvitadosGuardados(
            guardado.invitados
        );

        if (invitados !== null) {
            datos.invitados = invitados;
        }

        return {
            existe: true,
            datos: Object.keys(datos).length > 0
                ? datos
                : null
        };

    } catch (_error) {
        return {
            existe: false,
            datos: null
        };
    }
}

function actualizarBotonesGuardados() {
    const estado = leerUltimaSeleccion();

    botonUsarGuardado.hidden = !estado.datos;

    botonBorrarGuardado.hidden = !estado.existe;

    panelGuardados.hidden =
        botonUsarGuardado.hidden &&
        botonBorrarGuardado.hidden;
}

function guardarUltimaSeleccion(datos) {
    const seleccion = {
        tipo: datos.tipo,

        paquete: datos.paquete,

        extras: [...new Set(datos.extras)].filter(
            clave =>
                Object.prototype.hasOwnProperty.call(
                    TARIFAS.extras,
                    clave
                )
        ),

        invitados: String(datos.invitados).trim()
    };

    try {
        window.localStorage.setItem(
            CLAVE_ALMACENAMIENTO,
            JSON.stringify(seleccion)
        );

        actualizarBotonesGuardados();

    } catch (_error) {
        // El cotizador continúa funcionando si el almacenamiento falla.
    }
}

// Recuperar selección.
botonUsarGuardado.addEventListener("click", () => {
    const estado = leerUltimaSeleccion();

    if (!estado.datos) {
        actualizarBotonesGuardados();
        return;
    }

    if (estado.datos.tipo) {
        document.getElementById("tipo").value =
            estado.datos.tipo;
    }

    if (estado.datos.paquete) {
        formulario
            .querySelectorAll('input[name="paquete"]')
            .forEach(radio => {
                radio.checked =
                    radio.value === estado.datos.paquete;
            });
    }

    if (estado.datos.extras) {
        formulario
            .querySelectorAll('input[name="extras"]')
            .forEach(casilla => {
                casilla.checked =
                    estado.datos.extras.includes(casilla.value);
            });
    }

    if (estado.datos.invitados) {
        document.getElementById("invitados").value =
            estado.datos.invitados;
    }

    // Nunca se recuperan nombre, correo ni fecha.
    seIntentoEnviar = false;

    mostrarErrores({});

    actualizarCotizacion();

    // Enfocar el primer campo vacío.
    const primerCampoVacio = CAMPOS.find(
        campo =>
            !String(
                document.getElementById(campo).value
            ).trim()
    );

    if (primerCampoVacio) {
        document.getElementById(primerCampoVacio).focus();
    }

    estadoPreferencias.textContent =
        "Se recuperó la última selección. Completa tu nombre, correo y fecha.";
});

// Borrar selección.
botonBorrarGuardado.addEventListener("click", () => {
    try {
        window.localStorage.removeItem(
            CLAVE_ALMACENAMIENTO
        );
    } catch (_error) {
        // No interrumpir el funcionamiento.
    }

    actualizarBotonesGuardados();

    estadoPreferencias.textContent =
        "Los datos guardados se eliminaron de este navegador.";
});

// ---------- 8. Actualización en vivo ----------

function actualizarCotizacion(enfocarPrimerError = false) {
    const datos = leerFormulario();

    const errores = validarDatos(datos);

    if (seIntentoEnviar) {
        mostrarErrores(
            errores,
            enfocarPrimerError
        );
    }

    if (Object.keys(errores).length > 0) {
        mostrarMensajeNeutro();
        return false;
    }

    const cotizacion = calcularCotizacion(datos);

    mostrarResumen(datos, cotizacion);

    guardarUltimaSeleccion(datos);

    return true;
}

function programarActualizacion(escribirTexto) {
    if (temporizadorActualizacion) {
        clearTimeout(temporizadorActualizacion);
        temporizadorActualizacion = null;
    }

    if (escribirTexto) {
        temporizadorActualizacion = setTimeout(() => {
            actualizarCotizacion();
            temporizadorActualizacion = null;
        }, 400);

    } else {
        actualizarCotizacion();
    }
}

// Campos de texto, correo, número y notas: debounce 400 ms.
formulario.addEventListener("input", (evento) => {
    if (evento.target === campoNotas) {
        contadorNotas.textContent =
            `${campoNotas.value.length}/300`;
    }

    const esTextoONumero = evento.target.matches(
        'input[type="text"], input[type="email"], input[type="number"], textarea'
    );

    if (esTextoONumero) {
        programarActualizacion(true);
    }
});

// Select, fecha, radio y checkbox: actualización inmediata.
formulario.addEventListener("change", (evento) => {
    const esCampoDeCambioInmediato = evento.target.matches(
        'select, input[type="date"], input[type="checkbox"], input[type="radio"]'
    );

    if (esCampoDeCambioInmediato) {
        programarActualizacion(false);
    }
});

// Envío manual.
formulario.addEventListener("submit", (evento) => {
    evento.preventDefault();

    if (temporizadorActualizacion) {
        clearTimeout(temporizadorActualizacion);
        temporizadorActualizacion = null;
    }

    seIntentoEnviar = true;

    actualizarCotizacion(true);
});

// ---------- 9. Contador de notas ----------

contadorNotas.textContent =
    `${campoNotas.value.length}/300`;

// ---------- 10. Fecha mínima y máxima ----------

function fechaParaInput(fecha) {
    const dosDigitos = valor =>
        String(valor).padStart(2, "0");

    return `${fecha.getFullYear()}-${dosDigitos(fecha.getMonth() + 1)}-${dosDigitos(fecha.getDate())}`;
}

function sumarMesesParaInput(fecha, cantidad) {
    const mesDestino = fecha.getMonth() + cantidad;

    const ultimoDia = new Date(
        fecha.getFullYear(),
        mesDestino + 1,
        0
    ).getDate();

    return new Date(
        fecha.getFullYear(),
        mesDestino,
        Math.min(fecha.getDate(), ultimoDia)
    );
}

const hoy = new Date();

hoy.setHours(0, 0, 0, 0);

const fechaMinima = new Date(hoy);

fechaMinima.setDate(
    fechaMinima.getDate() + TARIFAS.diasAnticipacion
);

const fechaMaxima = sumarMesesParaInput(
    hoy,
    TARIFAS.maxMesesAnticipacion
);

document.getElementById("fecha").min =
    fechaParaInput(fechaMinima);

document.getElementById("fecha").max =
    fechaParaInput(fechaMaxima);

document.getElementById("anio").textContent =
    new Date().getFullYear();

actualizarBotonesGuardados();

// ---------- 11. Galería modal accesible ----------

const IMAGENES_GALERIA = [
    {
        nombre: "Mesa de postres",
        webp: "img/galeria-mesa-postres.webp",
        webp400: "img/galeria-mesa-postres-400.webp",
        jpg: "img/galeria-mesa-postres.jpg",
        jpg400: "img/galeria-mesa-postres-400.jpg",
        alt: "Mesa de postres con torta, cupcakes y dulces bajo una guirnalda de banderines"
    },
    {
        nombre: "Arco de globos",
        webp: "img/galeria-arco-globos.webp",
        webp400: "img/galeria-arco-globos-400.webp",
        jpg: "img/galeria-arco-globos.jpg",
        jpg400: "img/galeria-arco-globos-400.jpg",
        alt: "Arco de globos de colores sobre un panel para fotos"
    },
    {
        nombre: "Pista de baile",
        webp: "img/galeria-pista-baile.webp",
        webp400: "img/galeria-pista-baile-400.webp",
        jpg: "img/galeria-pista-baile.jpg",
        jpg400: "img/galeria-pista-baile-400.jpg",
        alt: "Pista de baile iluminada con bola de espejos y luces de colores"
    },
    {
        nombre: "Brindis",
        webp: "img/galeria-brindis.webp",
        webp400: "img/galeria-brindis-400.webp",
        jpg: "img/galeria-brindis.jpg",
        jpg400: "img/galeria-brindis-400.jpg",
        alt: "Dos copas brindando entre confeti y luces cálidas"
    }
];

const dialogoGaleria = document.getElementById(
    "dialogo-galeria"
);

const imagenAmpliada = document.getElementById(
    "imagen-ampliada"
);

const leyendaGaleria = document.getElementById(
    "leyenda-galeria"
);

const botonCerrarGaleria = document.getElementById(
    "cerrar-galeria"
);

const botonAnteriorGaleria = document.getElementById(
    "anterior-galeria"
);

const botonSiguienteGaleria = document.getElementById(
    "siguiente-galeria"
);

let indiceGaleria = 0;
let botonQueAbrioGaleria = null;

function actualizarImagenGaleria() {
    const imagen = IMAGENES_GALERIA[indiceGaleria];

    imagenAmpliada.src = imagen.jpg;

    imagenAmpliada.srcset =
        `${imagen.jpg400} 400w, ${imagen.jpg} 800w`;

    imagenAmpliada.sizes =
        "(max-width: 700px) 90vw, 900px";

    imagenAmpliada.alt = imagen.alt;

    const fuenteWebp =
        dialogoGaleria.querySelector("source");

    fuenteWebp.srcset =
        `${imagen.webp400} 400w, ${imagen.webp} 800w`;

    fuenteWebp.sizes =
        "(max-width: 700px) 90vw, 900px";

    leyendaGaleria.textContent = imagen.nombre;
}

// Cada miniatura abre el diálogo.
document.querySelectorAll(".galeria__abrir")
    .forEach(boton => {
        boton.addEventListener("click", () => {
            indiceGaleria = Number(boton.dataset.indice);

            botonQueAbrioGaleria = boton;

            actualizarImagenGaleria();

            dialogoGaleria.showModal();

            botonCerrarGaleria.focus();
        });
    });

// Cerrar.
botonCerrarGaleria.addEventListener("click", () => {
    dialogoGaleria.close();
});

// Anterior.
botonAnteriorGaleria.addEventListener("click", () => {
    indiceGaleria =
        (indiceGaleria - 1 + IMAGENES_GALERIA.length) %
        IMAGENES_GALERIA.length;

    actualizarImagenGaleria();
});

// Siguiente.
botonSiguienteGaleria.addEventListener("click", () => {
    indiceGaleria =
        (indiceGaleria + 1) %
        IMAGENES_GALERIA.length;

    actualizarImagenGaleria();
});

// Clic fuera del contenido.
dialogoGaleria.addEventListener("click", evento => {
    if (evento.target === dialogoGaleria) {
        dialogoGaleria.close();
    }
});

// Al cerrar, devolver el foco a la miniatura.
dialogoGaleria.addEventListener("close", () => {
    if (botonQueAbrioGaleria) {
        botonQueAbrioGaleria.focus();
        botonQueAbrioGaleria = null;
    }
});