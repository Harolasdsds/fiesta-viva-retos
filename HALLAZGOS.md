# HALLAZGOS.md · Reto 1: Caza de errores del cotizador

Fecha fija de las pruebas: **23/11/2026**
(new Date(2026, 10, 23)).

| Entrada probada | Comportamiento anterior | Comportamiento corregido | Riesgo que se evita |
|---|---|---|---|
| Invitados 1e2 o 0x20 | Number() los convertía en números válidos. | Se acepta únicamente una cadena de cifras decimales. | Evita formatos numéricos inesperados. |
| Invitados 050, +50 o 20.0 | Number() podía interpretarlos como valores numéricos. | Se rechazan signos, ceros iniciales y decimales. | Evita interpretaciones ambiguas. |
| Invitados " 50 " | Se aceptaba con Number(). | Se recortan espacios y se interpreta como 50. | Conserva una entrada válida sin aceptar formatos incorrectos. |
| Adicionales dj, dj | El mismo adicional podía sumarse dos veces. | Se eliminan duplicados con Set. | Impide inflar una cotización. |
| Adicionales toString y constructor | Se podían acceder a propiedades heredadas y producir NaN. | Se aceptan solamente claves propias de TARIFAS.extras. | Evita claves heredadas y resultados corruptos. |
| Paquete constructor | La validación podía considerarlo válido por herencia. | Se exige una clave propia de TARIFAS.paquetes. | Evita paquetes manipulados. |
| Tipo toString | La validación podía encontrar una propiedad heredada. | Se exige una clave propia de TARIFAS.tipos. | Evita tipos de evento inválidos. |
| Fecha 2028-05-23 y 2028-05-24 | No existía límite máximo de anticipación. | Se acepta hasta 18 meses desde hoy. | Limita fechas fuera del horizonte permitido. |
| Nombre 123, Al y José Ñandú | Se contaban caracteres, no letras. | Se requieren al menos tres letras Unicode. | Evita nombres inválidos sin rechazar tildes ni ñ. |
| Correo ana@correo..com | La expresión inicial podía aceptar puntos consecutivos. | El patrón nuevo rechaza puntos consecutivos. | Evita direcciones mal formadas. |

## Verificación

- Se conservaron las 10 pruebas originales.
- Se añadieron casos de validación A-J del Reto 1.
- Se probaron las nuevas tarifas.
- Se verificaron los descuentos y los cálculos de WhatsApp.

Comando:

`node pruebas/cotizador.test.js`

Resultado final: **33 pruebas superadas y 0 fallidas**.