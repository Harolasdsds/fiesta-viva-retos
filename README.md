# Fiesta Viva · Sitio web con cotizador de eventos

Proyecto académico del curso Desarrollo Web I, Semana 13.

Fiesta Viva es una empresa ficticia creada para practicar HTML5,
CSS3, JavaScript, pruebas, accesibilidad, seguridad y uso
responsable de asistentes de IA.

## Cómo ejecutar el proyecto

1. Abre la carpeta en Visual Studio Code.
2. Abre index.html con Live Server.
3. Para ejecutar las pruebas, abre una terminal en la
   carpeta raíz y ejecuta:

   node pruebas/cotizador.test.js

4. Para generar las imágenes de 400 px:

   python -m pip install Pillow

   python generar_imagenes.py

El script procesa seis imágenes de servicios y cuatro de galería.
Cada WebP generado se comprueba para que pese menos de 15 KB.

También crea la copia JPG de respaldo de Baby shower, que
no existía en el ZIP original.

## Estructura del proyecto

- index.html: página principal.
- css/estilos.css: estilos y diseño responsive.
- js/cotizador.js: tarifas, validaciones y cálculos.
- js/app.js: interacción con la página y el formulario.
- img/: imágenes originales y versiones optimizadas.
- pruebas/: pruebas automáticas.
- generar_imagenes.py: generación de imágenes de 400 px.
- HALLAZGOS.md: análisis del Reto 1.
- evidencias/: capturas de los retos.

## Reglas de negocio

Paquetes por invitado, sin IGV:

- Esencial: S/ 45.
- Clásico: S/ 70.
- Premium: S/ 110.

Adicionales:

- DJ y sonido: S/ 900.
- Fotografía y video: S/ 1 200.
- Hora loca: S/ 650.
- Animación infantil: S/ 500.
- Mesa de postres: S/ 750.
- Barra de cocteles: S/ 1 100.

Otras reglas:

- Invitados: entre 20 y 500.
- Anticipación mínima: 15 días.
- Anticipación máxima: 18 meses.
- Descuento por volumen: 5 % desde 200 invitados.
- El descuento se aplica únicamente al paquete.
- Recargo por sábado: 10 %.
- IGV: 18 % después del recargo.

# RETOS IMPLEMENTADOS

## Reto 1 · Caza de errores del cotizador

Se reforzaron las validaciones de invitados, fechas,
nombres, correos, tipos de eventos y paquetes.

Los adicionales duplicados se cuentan una sola vez.
Las claves desconocidas y heredadas se ignoran.

Se añadieron pruebas automáticas para comprobar
las entradas incorrectas.

Evidencia:
- Pruebas fallando antes de las correcciones.
- Pruebas superadas después de las correcciones.
- Archivo HALLAZGOS.md.

## Reto 2 · Adicionales generados desde TARIFAS

Se agregó Barra de cocteles, con un precio de S/ 1 100.

El formulario genera automáticamente las seis casillas
a partir del objeto TARIFAS.extras.

Se utiliza createElement y createTextNode para crear
los elementos sin utilizar innerHTML.

Para agregar un séptimo adicional, basta con incorporar
una nueva entrada en TARIFAS.extras con su clave,
nombre y precio. La interfaz lo mostrará automáticamente.

Evidencia:
- Captura del formulario con seis adicionales.
- Captura de la cotización del caso 2.
- Pruebas superadas.

## Reto 3 · Descuento por volumen

Se incorporó un descuento del 5 % a partir de
200 invitados.

El descuento afecta únicamente al precio del paquete,
no a los adicionales.

Se aplica antes del recargo por sábado y el IGV.

El descuento aparece en el detalle como un importe negativo.

Evidencia:
- Captura del resumen con descuento.
- Captura de las pruebas superadas.
- Explicación del orden de cálculo.

## Reto 4 · Total en vivo sin invadir al usuario

La cotización se actualiza automáticamente cuando
cambian los campos del formulario.

Los campos de texto y numéricos utilizan debounce
de 400 milisegundos.

Antes del primer envío se muestra un mensaje neutro,
sin errores rojos.

Después del primer intento de cálculo, los campos
se vuelven a validar al modificarse.

Se utiliza una región role=status independiente
para anunciar únicamente el total actualizado.

Decisión de accesibilidad:

El resumen completo no es una región aria-live,
porque repetir toda la tabla en cada modificación
saturaría al lector de pantalla.

La región de estado comunica únicamente el total,
que es la información principal que cambia.

Evidencia:
- Formulario incompleto.
- Cotización automática.
- Captura de las pruebas.

## Reto 5 · Notas del cliente, sin XSS

Se incorporó el campo opcional Detalles del evento,
con un máximo de 300 caracteres.

Se agregó un contador asociado al campo.

Las notas aparecen en el resumen bajo el título
Tus notas y conservan sus saltos de línea.

Se utiliza textContent para mostrar los datos.

¿Por qué evita XSS?

Porque textContent introduce el contenido como texto
y no interpreta etiquetas HTML ni ejecuta atributos
o scripts introducidos por el usuario.

Evidencia:
- Captura del texto malicioso mostrado literalmente.
- Captura de las notas en dos líneas.
- Captura de la consola del navegador.

## Reto 6 · Enviar la cotización por WhatsApp

Se implementaron dos funciones puras:

- crearMensajeWhatsApp()
- crearUrlWhatsApp()

El texto se codifica mediante encodeURIComponent
y se genera un enlace con el formato oficial wa.me.

El mensaje incluye el nombre, tipo de evento, fecha,
invitados, paquete, adicionales y total.

No se incluye el correo electrónico del cliente.

Minimización de datos:

El correo no es necesario para iniciar la conversación
por WhatsApp, por lo que se evita compartir ese dato.

El número 51900000000 es ficticio y solamente
sirve como marcador del laboratorio.

Evidencia:
- Captura del botón de WhatsApp.
- Captura del enlace generado.
- Pruebas automáticas.

## Reto 7 · Recordar mi última selección

Se implementó localStorage con la clave:

fiestaViva.v1

Únicamente se guardan:

- Tipo de evento.
- Paquete.
- Adicionales.
- Número de invitados.

No se almacenan nombre, correo, fecha ni notas.

Se incorporaron dos botones:

- Usar mi última selección.
- Borrar datos guardados.

Los datos recuperados se validan antes de aplicarse.

Si el almacenamiento no está disponible o el JSON
es inválido, el cotizador sigue funcionando.

Evidencia:
- Captura de Local Storage.
- Captura de recuperación.
- Captura de eliminación.

## Reto 8 · Galería ampliable y accesible

Las cuatro imágenes se encuentran dentro de botones
con nombres accesibles.

Se utilizó el elemento dialog con showModal().

La ventana permite:

- Ampliar las imágenes.
- Navegar con Anterior y Siguiente.
- Cerrar con el botón Cerrar.
- Cerrar mediante Escape.
- Cerrar haciendo clic fuera del contenido.

Al cerrar, el foco regresa al botón que abrió la imagen.

Se utiliza el comportamiento modal nativo para mantener
el foco dentro del diálogo y evitar la interacción
con el contenido de fondo.

Se respetó la preferencia de movimiento reducido.

Evidencia:
- Captura de escritorio.
- Captura de 375 px.
- Verificación de teclado.

## Reto 9 · Imágenes responsivas y auditoría Lighthouse

Se incorporaron versiones WebP y JPG de 400 px
para las seis imágenes de servicios y las cuatro
imágenes de galería.

Se utilizaron srcset y sizes para que el navegador
seleccione la imagen según el tamaño disponible
y la densidad de pantalla.

Se conservaron width, height y loading="lazy".

Las imágenes WebP de 400 px deben pesar menos de 15 KB.

### Mediciones antes y después

Completar con las mediciones reales obtenidas
en DevTools y Lighthouse.

| Medición | Antes | Después | Mejora |
|---|---|---|---|
| Peso transferido al abrir (KB) | Pendiente | Pendiente | Pendiente |
| Número de imágenes descargadas | Pendiente | Pendiente | Pendiente |
| LCP (s) | Pendiente | Pendiente | Pendiente |
| CLS | Pendiente | Pendiente | Pendiente |
| Lighthouse: Rendimiento | Pendiente | Pendiente | Pendiente |
| Lighthouse: Accesibilidad | Pendiente | Pendiente | Pendiente |

No se inventan puntuaciones ni mediciones.

Se deben registrar los valores antes y después,
con caché desactivada y modo móvil.

También se debe comprobar la descarga con DPR 1 y DPR 2.

Evidencia:
- Captura de Red antes y después.
- Captura de Lighthouse antes y después.
- Tabla completa.
- Explicación de densidad de píxeles.

## Reto 10 · Preguntas frecuentes con IA verificada

Se incorporó una sección de seis preguntas
y respuestas mediante details y summary.

Se verificaron los precios, los adicionales,
el rango de invitados, la anticipación,
el recargo de sábado, el descuento y el IGV.

Se eliminaron afirmaciones que no estaban
respaldadas por los datos del caso.

### Bitácora de prompts y verificación

Nota: las siguientes entradas son resúmenes de las
instrucciones de trabajo asistidas, no transcripciones
literales de tres mensajes independientes. Si el docente
solicita el historial exacto, deben sustituirse por los
prompts reales utilizados.

| Instrucción de trabajo | Resumen de respuesta | Problema detectado | Corrección |
|---|---|---|---|
| Analizar el proyecto y desarrollar los diez retos del laboratorio. | Revisión de estructura, reglas y componentes. | Había validaciones insuficientes y funciones pendientes. | Se contrastaron los cambios con cada requisito del PDF. |
| Revisar reglas de precios, validaciones y casos de prueba. | Propuestas de pruebas y correcciones del cotizador. | Conversiones numéricas permisivas, claves heredadas y extras repetidos. | Se implementaron validaciones estrictas y se ejecutaron pruebas con Node.js. |
| Elaborar preguntas frecuentes basadas únicamente en las reglas proporcionadas. | Borrador de seis preguntas y respuestas. | Riesgo de inventar garantías, políticas y cifras comerciales. | Se conservaron únicamente afirmaciones verificables. |

### Clasificación de afirmaciones

| Afirmación | Decisión | Justificación |
|---|---|---|
| Se requiere al menos 15 días de anticipación. | Conservar | Coincide con la regla del cotizador. |
| Se devuelve el 100 % del adelanto si se cancela 48 horas antes. | Eliminar | No existe política de devolución. |
| Más de 10 años de experiencia y 3 000 eventos. | Eliminar | Cifras inventadas. |
| Los sábados tienen un recargo del 10 %. | Conservar y precisar | Se aplica sobre paquete con descuento, si corresponde, y adicionales. |
| Los precios incluyen IGV. | Corregir | Los paquetes se publican sin IGV. |
| Se aceptan todas las tarjetas. | Eliminar | No existe información sobre medios de pago. |
| El cotizador acepta entre 20 y 500 invitados. | Conservar | Coincide con las tarifas y validaciones. |
| Desde 200 invitados hay 5 % de descuento en todo el pedido. | Corregir | El descuento solo se aplica al paquete. |

## Uso de inteligencia artificial

Se utilizó un asistente de IA para analizar la
estructura del proyecto, proponer modificaciones,
explicar los cambios, generar pruebas y redactar
un borrador de preguntas frecuentes.

El código se contrastó con las reglas y los resultados
numéricos del laboratorio.

Se corrigieron errores de validación, acceso a
propiedades heredadas, duplicación de adicionales
y cálculo de descuentos.

Las preguntas frecuentes se limitaron a información
verificada contra los datos del caso.

El estudiante debe revisar el código, ejecutar
las pruebas y completar las mediciones y evidencias
con sus propios resultados.

## Evidencias pendientes

Crear una carpeta llamada evidencias/ y colocar
las capturas indicadas en cada reto.

Los nombres de las capturas deben seguir la
nomenclatura solicitada por el docente.