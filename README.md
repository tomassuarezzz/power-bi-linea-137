# Línea 137 · Análisis de llamados por violencia familiar

Proyecto académico individual de Coderhouse, realizado en 2024. Preparé los datos, construí el modelo, definí las medidas en DAX y diseñé el informe en Power BI.

## Tablero interactivo

[Abrir la versión web](https://tomassuarezzz.github.io/power-bi-linea-137/). Incluye Portada, Información general, Víctimas, Agresores y Violencia. Se construyó con los mismos 8.283 casos de la entrega, agrupados por mes y categoría. Admite un rango mensual y un filtro de categoría por vista. Los grupos pequeños se omiten o agrupan, por lo que los desgloses pueden diferir de las capturas originales. La página Violencia usa indicadores calculados a partir de categorías, y la vista de Agresores cuenta casos por vínculo.

## Qué analiza

El informe permite explorar la evolución mensual de los llamados atendidos, consultar los indicadores generales y comparar los tipos de violencia reportados. Incluye páginas de detalle sobre víctimas y agresores, con filtros por fecha y género.

- **Período del informe:** 1 de enero de 2023 al 30 de abril de 2024.
- **Fuente:** el CSV unificado del Ministerio de Justicia abarca de enero de 2017 a julio de 2024. [Portal de Datos Justicia Argentina](https://datos.jus.gob.ar/dataset/linea-137-victimas-de-violencia-familiar)

## Cómo se construyó

Organicé el análisis en una tabla de casos y una tabla de categorías de violencia. Usé una tabla calendario para el análisis temporal y medidas DAX para resumir los indicadores. El informe distingue los casos, las víctimas y los agresores como unidades de análisis. Los indicadores describen los llamados atendidos en el período del informe.

## Capturas del informe

### Información general

Totales, evolución mensual de llamados y distribución por género, con el período visible en el filtro de fecha.

![Información general del informe de Power BI](imagenes/coderhouse-informacion-general.png)

### Violencia

Tipos de violencia reportados y desglose de los más frecuentes por rango etario.

![Página Violencia del informe de Power BI](imagenes/coderhouse-violencia.png)

El repositorio contiene la documentación y las capturas agregadas. El enlace a la fuente permite consultar los datos en el portal oficial.