# CUCA App · Gestión comercial para el mostrador

**IF Consultoria**　/　Punto de venta · Inventario · Tesorería · Auditoría

¿Qué pasa si el cajero cobra, la pantalla deja de responder y vuelve a tocar el botón? Para el comercio, el resultado tiene que ser **un ticket, una salida de mercadería y un solo ingreso de efectivo**.

Desarrollé CUCA para conectar la atención en el mostrador con el control del negocio. El comercio puede operar en una computadora local, seguir los movimientos que explican el saldo y revisar las diferencias al final del turno.

[**Probar un turno en vivo**](https://ifalliancegroup-a11y.github.io/cuca-app-demo/)　·　[Video de 40 segundos](https://ifalliancegroup-a11y.github.io/cuca-app-demo/media/recorrido.mp4)　·　[Ingeniería](ingenieria.md)　·　[Pruebas](#ejecutar-y-verificar)

![CUCA · Venta registrada y opción para reintentar el cobro](media/vista-2.png)

## Probá un turno de principio a fin

Empezás con $20.000 en caja y 10 unidades de un artículo de $3.500. Usá los valores sugeridos o cambiá las cantidades para comprobar las reglas.

| Pantalla | Decisión | Qué podés comprobar |
|---|---|---|
| [01 · Caja](media/vista-1.png) | Vendé 7 unidades | El ticket suma $24.500 y el efectivo llega a $44.500. |
| [02 · Reintento](media/vista-2.png) | Volvé a cobrar el mismo ticket | El efectivo sigue en $44.500. |
| [03 · Inventario](media/vista-3.png) | Revisá el mínimo de 3 y recibí 5 | Quedan 8 unidades. La recepción por sí sola no mueve efectivo. |
| [04 · Devolución](media/vista-4.png) | Reintegrá una unidad | Hay 9 unidades disponibles. El ticket original se conserva y la venta neta queda en $21.000. |
| [05 · Gastos](media/vista-5.png) | Pagá $2.000 de flete | Baja la caja y se mantiene la venta neta. |
| [06 · Arqueo](media/vista-6.png) | Compará el conteo con el saldo | $20.000 + $24.500 − $3.500 − $2.000 = **$39.000**. |
| [07 · Diferencia](media/vista-7.png) | Intentá cerrar con $38.000 | La demo mantiene abierto el turno. |
| [08 · Libro diario](media/vista-8.png) | Cerrá con $39.000 | Revisá la secuencia y comprobá que el reintento no generó otra venta. |

![CUCA · Movimientos que explican el cierre](media/vista-8.png)

## Qué abarca la aplicación completa

| Área | Trabajo que resuelve en el comercio | Evidencia pública |
|---|---|---|
| Catálogo y lectura | Identificación por código, artículos de peso variable y venta genérica | [Diseño del mostrador](ingenieria.md#mostrador) |
| Punto de venta | Cobro, pagos parciales, impresión térmica y reimpresión del comprobante interno | Simulación de venta en efectivo y reintento |
| Mercadería | Ingreso de varios artículos, costo opcional, ajustes y alertas por mínimo o inactividad | [Consulta SQL](demos/stock.sql) y [cuatro escenarios](caso-tecnico.md) |
| Correcciones | Devoluciones parciales y trazabilidad de operaciones anteriores | Reintegro con control del remanente |
| Tesorería | Turnos, egresos, registro de gastos y diferencias justificadas | Flete, arqueo y cierre con coincidencia exacta |
| Administración | Permisos de usuario, libro diario, informes PDF, estadísticas y exportación | Historial de la sesión y [modelo de datos](ingenieria.md#registros) |
| Continuidad | Respaldo local, copias por turno y recuperación desde copia externa cifrada | [Estrategia de recuperación](ingenieria.md#continuidad) |

## Cómo está construido

El sistema usa **Python y SQLite** en Windows, con una interfaz local en HTML, CSS y JavaScript. Mantener los datos en el comercio permite registrar ventas sin depender de internet. El diseño contempla la pérdida de respuesta al cobrar, la corrección de un ticket después del cierre y la restauración de datos.

[Arquitectura, secuencia de cobro y fallos](ingenieria.md) · [Caso SQL explicado](caso-tecnico.md) · [Abrir laboratorio de alertas](https://ifalliancegroup-a11y.github.io/cuca-app-demo/detalle.html)

### Una segunda prueba para evaluar el código

Un producto lleva siete días sin venderse. Si hoy recibís cinco unidades, ¿deberían desaparecer las dos alertas? La [consulta de SQLite](demos/stock.sql) obtiene el stock de los movimientos y la última venta de otra tabla. La reposición resuelve el faltante. La fecha de la última venta sigue igual.

![CUCA · Reposición con inactividad pendiente](media/paso-3.png)

El [programa de prueba](demos/stock.mjs) ejecuta la consulta sobre datos ficticios en memoria. El [motor interactivo](motor.js) cubre una venta por turno en pesos enteros, con [seis pruebas propias](motor.test.mjs). Esta simplificación permite aislar los efectos de cada acción. El sistema completo admite más operaciones y controles de cierre.

## Ejecutar y verificar

[Descargá el proyecto](https://github.com/ifalliancegroup-a11y/cuca-app-demo/archive/refs/heads/main.zip), descomprimilo y abrí `index.html`. Funciona sin cuenta. Los cambios quedan en memoria hasta reiniciar el caso o recargar la página.

Para reproducir los cálculos con Node.js 24 y npm, sin instalar paquetes externos, ejecutá desde la carpeta del proyecto

```sh
npm test
npm run build
```

El primer comando ejecuta los casos y las pruebas de la muestra. El segundo regenera `detalle.html` con los cuatro estados del laboratorio. La [interfaz interactiva](interfaz.js) se ejecuta directamente en el navegador. [Ver ejecuciones de GitHub Actions](https://github.com/ifalliancegroup-a11y/cuca-app-demo/actions/workflows/tests.yml).

Las pantallas y el video se prepararon para esta demostración con datos ficticios. El código publicado incluye una selección del sistema y un simulador independiente. La aplicación completa, sus integraciones y los datos de operación permanecen privados.

---

**Juan Ignacio Barreiro** · Cofundador y desarrollador de software en IF Consultoria  
[Contame cómo cerrás la caja de tu comercio](https://www.linkedin.com/in/juan-ignacio-barreiro-835a9144a/) · [Ver también Galleguitas](https://github.com/ifalliancegroup-a11y/galleguitas-demo)

© 2026 IF Consultoria. Muestra para evaluación profesional. Todos los derechos reservados.
