# CUCA App · Inventario para comercios

**IF Consultoria**　 /　 SQL · SQLite en memoria　 /　 Datos ficticios

Un producto llega al mínimo de stock y lleva una semana sin venderse. ¿Qué aviso debería desaparecer al reponerlo?

CUCA App distingue dos decisiones del comercio. Una es cuánto comprar. La otra es qué productos revisar porque dejaron de venderse. Seguí cómo cambian los avisos al recibir mercadería.

[**Abrir demo interactiva**](https://ifalliancegroup-a11y.github.io/cuca-app-demo/detalle.html)　 ·　 [Video de 20 segundos](https://ifalliancegroup-a11y.github.io/cuca-app-demo/media/demo.mp4)　 ·　 [**Descargar demo**](https://github.com/ifalliancegroup-a11y/cuca-app-demo/archive/refs/heads/main.zip)　 ·　 [Código de la prueba](demos/stock.mjs)

![CUCA App · Alertas después de la reposición](media/paso-3.png)

### Probar sin instalar nada

[Abrí la demo en tu navegador](https://ifalliancegroup-a11y.github.io/cuca-app-demo/detalle.html). Para usarla sin conexión, descargá el ZIP, descomprimilo y abrí **detalle.html**. Avanzá con el botón de la derecha o volvé al paso anterior para comparar. La interfaz recorre cuatro estados calculados por el código de la muestra.

| Captura | Acción | Resultado |
|---|---|---|
| [01](media/paso-1.png) | Vender 7 de las 10 unidades | Quedan 3, justo en el mínimo. |
| [02](media/paso-2.png) | Llegar al séptimo día sin ventas | Se activan los dos avisos. |
| [03](media/paso-3.png) | Reponer 5 unidades | Hay 8 disponibles y continúa la alerta por inactividad. |
| [04](media/paso-4.png) | Desactivar ambos umbrales | Se retiran los avisos y se conservan las existencias. |

## Arquitectura de la demostración

```mermaid
flowchart TD
  A["Movimientos"] --> B["Sumar unidades por producto"]
  C["Ventas"] --> D["Buscar última venta"]
  D --> E["Calcular días sin ventas"]
  F["Catálogo y umbrales"] --> G{"¿Stock bajo?"}
  F --> H{"¿Sin rotación?"}
  B --> G
  E --> H
  G --> I["Vista de alertas"]
  H --> I
```

La [consulta de inventario](demos/stock.sql) agrupa movimientos y ventas por separado antes de unirlos al catálogo. Así evita multiplicar cantidades al cruzar varias ventas con varios movimientos. Si falta una venta, toma la fecha configurada para evaluar inactividad. Un umbral nulo desactiva su alerta.

El programa de prueba carga un esquema mínimo en SQLite en memoria. Verifica el límite inclusivo de stock, el día exacto de inactividad, la reposición y la desactivación de umbrales. La base desaparece al finalizar.

### Reproducir los resultados

Con Node.js 24 y npm, desde la carpeta descomprimida y sin instalar dependencias externas:

```sh
npm test
npm run build
```

El primer comando ejecuta las pruebas. El segundo vuelve a calcular los cuatro escenarios y genera `detalle.html` desde [la plantilla](plantilla.html). Para ensayar otros valores, ajustá los datos y las expectativas en [el programa de demostración](demos/stock.mjs).

### Alcance y contacto

La muestra incluye código seleccionado del sistema y una interfaz creada para explicar sus reglas. Las capturas y el video corresponden a esa interfaz. La aplicación completa, las integraciones y los datos operativos permanecen privados.

**Juan Ignacio Barreiro** · Cofundador y desarrollador de software en IF Consultoria  
[Contame qué proceso querés mejorar](https://www.linkedin.com/in/juan-ignacio-barreiro-835a9144a/) · [Ver también Galleguitas](https://github.com/ifalliancegroup-a11y/galleguitas-demo)

© 2026 IF Consultoria. Muestra para evaluación profesional. Todos los derechos reservados.

