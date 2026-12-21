# CUCA App · Ingeniería del punto de venta

[Volver al proyecto](README.md) · [Probar en el navegador](https://ifalliancegroup-a11y.github.io/cuca-app-demo/) · [Inspeccionar la consulta](demos/stock.sql)

## Mostrador

El cuello de botella de una caja suele aparecer cuando algo falla mientras hay gente esperando. El operador necesita distinguir entre una venta que nunca se registró y una venta confirmada cuya respuesta se perdió. Reenviar el pedido con una identidad nueva podría descontar mercadería dos veces.

La interfaz del sistema corre en un navegador local. El servicio Python concentra las validaciones y la escritura en SQLite. El artículo puede venir de una lectura común, un código de peso variable o una carga genérica con código 00. La identificación precede al cálculo del ticket. Un comprobante térmico interno puede volver a imprimirse sin generar otra venta. Su alcance es interno al comercio.

## Frontera de la operación

Secuencia conceptual del sistema completo para una respuesta perdida.

```mermaid
sequenceDiagram
    participant C as Caja
    participant P as Servicio local
    participant D as SQLite
    C->>P: Preparar venta con referencia
    P->>D: Verificar estado de la solicitud
    alt Solicitud vigente
        P->>D: Guardar venta, ítems y movimientos juntos
        D-->>P: Confirmación
        P--xC: Se pierde la respuesta
        C->>P: Consultar la misma referencia
        P->>D: Buscar venta ya confirmada
        D-->>P: Ticket existente
        P-->>C: Recuperar resultado
    else Solicitud cancelada
        P-->>C: Impedir el cobro
    end
```

La escritura conjunta evita que una venta quede registrada con solo parte de sus movimientos. La referencia sirve para resolver un problema diferente, la incertidumbre del operador después de la confirmación. Una copia de seguridad posterior tiene su propio resultado. Si falla el respaldo, repetir el cobro sería una corrección equivocada.

En la demo, [apply](motor.js) busca la referencia en una lista local antes de validar el siguiente movimiento. Una repetición idéntica devuelve la misma lista. Cambiar la cantidad con la referencia original genera un error. Esto ilustra la regla funcional. El navegador no reproduce concurrencia, transacciones de disco ni recuperación ante cortes de energía.

## Registros

| Registro conceptual | Relación | Pregunta que permite contestar |
|---|---|---|
| Turno | Agrupa apertura, movimientos y conteo | ¿Cuánto efectivo debería haber ahora? |
| Ticket e ítem | Identifican artículo, cantidad y valor de venta | ¿Qué se cobró originalmente? |
| Devolución | Se aplica sobre lo que aún se puede reintegrar | ¿Cuánto queda disponible para devolver? |
| Movimiento de inventario | Entrada o salida vinculada al artículo | ¿Por qué cambió el disponible? |
| Egreso de caja | Identifica el dinero que salió del turno | ¿Por qué el efectivo difiere de la venta neta? |
| Gasto | Registra el concepto económico | ¿Qué costo tuvo la operación y dónde se pagó? |

### Tres decisiones que cambian los informes

- **Costo desconocido.** Al recibir varios artículos puede faltar el precio de compra de uno. Guardar cero lo haría parecer gratuito y alteraría la lectura del margen.
- **Venta corregida después del cierre.** Un reintegro posterior debe poder rastrearse hasta el ticket sin reescribir el conteo histórico. En la muestra se trabaja en un turno y el cierre bloquea nuevas operaciones.
- **Gasto y salida de caja.** Si se registra una factura pagada desde otra cuenta, descontarla además del efectivo produciría una diferencia ficticia. En el ejemplo, el flete sí se paga desde la caja.

## Continuidad

La instalación local permite seguir vendiendo cuando falla internet. A cambio, el equipo del comercio concentra información que debe poder recuperarse. La estrategia contempla copias locales, respaldo por turno y recuperación externa cifrada. La verificación operativa después de restaurar consiste en contrastar el último cierre, los tickets recientes y el detalle de los movimientos antes de reanudar la carga.

## Qué verificar en el código público

| Prueba | Riesgo que detecta | Resultado esperado |
|---|---|---|
| Repetir la venta y luego cambiar sus datos con el mismo ID | Duplicar ventas o aceptar una corrección silenciosa | Se conserva la venta y se rechaza el cambio |
| Devolver 1 y luego 7 sobre una venta de 7 | Reintegrar más de lo vendido | El segundo intento falla |
| Pagar un flete y comparar ventas con efectivo | Descontar dos veces el gasto | Ventas netas de $21.000 y caja de $39.000 |
| Intentar cerrar con una diferencia | Perder trazabilidad del faltante | El simulador exige coincidencia. El sistema contempla justificación |
| Reponer tras siete días sin ventas | Confundir rotación con cantidad | Se apaga solo la alerta de mínimo |

[Pruebas de movimientos](motor.test.mjs) · [Escenarios SQLite](demos/stock.mjs) · [Análisis de la consulta](caso-tecnico.md)
