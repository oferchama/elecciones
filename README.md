# La Moncloa: un simulador político de España

**Juega en línea: [elecciones.regalitogames.com](https://elecciones.regalitogames.com)**

Un juego de estrategia por turnos en el que presides el Gobierno de España. Decides las políticas, cuadras las cuentas, mantienes contentos a los votantes y a tus socios, y te juegas el cargo en unas elecciones con el sistema electoral español.

En español y en inglés: el juego elige el idioma del navegador, se puede cambiar desde la pantalla de inicio o el menú, y recuerda la elección. También vale `?lang=es` o `?lang=en` en el enlace.

*A turn-based strategy game in which you lead the Government of Spain. Available in Spanish and English: it follows your browser's language, you can switch from the start screen or the menu, and it remembers your choice.*

## Cómo jugar

Abre `index.html` con doble clic: no hace falta instalar nada. Todo, fuentes y librerías incluidas, se sirve desde la propia carpeta: el juego no hace peticiones a terceros. Desde un archivo local el navegador no deja cargar el mapa por comunidades; con el servidor de abajo, sí.

También puedes servirlo en local:

```bash
node serve.js
```

y abrir http://localhost:8080. La partida se guarda sola en el navegador.

## Qué incluye

- **92 políticas** en 13 áreas: impuestos; trabajo y salarios; empresa e industria; pensiones y prestaciones; sanidad y educación; vivienda; inmigración; seguridad y justicia; Estado y territorio; derechos y valores; energía y clima; infraestructuras y transporte; y campo y mundo rural. Entre ellas, ley antiokupación, expulsiones y retorno de inmigrantes, prioridad nacional, subvenciones a sindicatos y patronal, multirreincidencia, pin parental, prohibición del burka, elección judicial del CGPJ y contratación en origen.
- **Las promesas se miden con el control**: si una promesa pide «Estricto», cualquier posición del control que diga «Estricto» la cumple, y el panel de cada política marca con ✓ o ✗ las promesas y exigencias de los socios que dependen de ella.
- **26 indicadores** que se influyen entre sí con retraso (paro, coste de la vivienda, prima de riesgo, sequía, España vaciada, tensión territorial, natalidad…) y **15 situaciones** que se activan al cruzar umbrales. Encima actúan fuerzas que no controlas: la economía mundial, los tipos del BCE, el petróleo, la tensión geopolítica, la presión migratoria, la automatización, los fondos europeos, el cambio climático y el envejecimiento.
- **22 grupos de votantes** simulados con unos 7.500 electores en 52 provincias. Los grupos crecen y menguan con el país.
- **Elecciones como las reales**: D'Hondt en cada provincia, umbral del 3 %, 350 escaños, investidura, repetición electoral y moción de censura.
- **Campaña con promesas**: lo que prometes se convierte en el objetivo de tu mandato, y los votantes te castigan si no lo cumples.
- **Siete escenarios**. El predeterminado, **Elecciones de 2026**, parte del resultado real del 29 de noviembre de 2026 (132 escaños para el equivalente del PP, 52 para el de Vox y 2 para el de UPN): gobiernas en coalición con 186 diputados, heredas las leyes del Gobierno anterior y empiezas con diez promesas del programa y del pacto de coalición: liberalizar el suelo para el millón de viviendas, bajar el IRPF, suprimir Patrimonio, no pagar Sucesiones entre padres e hijos, desalojar okupas en 24 horas, acabar con las cesiones al independentismo, pensiones con el IPC, remigración, prioridad nacional y blindar las fronteras. Además: un gobierno progresista, mayoría absoluta, la burbuja de 2006, la Gran Recesión de 2012, el procés de 2017 y una España aleatoria. Puedes elegir la ideología y el modelo territorial de tu partido.
- **32 sucesos y dilemas**, muchos ligados a tus políticas: también los que traen las expulsiones o la prioridad nacional, como la falta de temporeros, un expediente de Bruselas o un socio que amenaza con romper la coalición.
- **En las redes**: ciudadanos, políticos de la oposición y medios comentan cada trimestre lo que haces y lo que pasa, con su gracia y su mala uva.

Todos los partidos son ficticios.

## Estructura

| Archivo | Contenido |
|---|---|
| `js/i18n.js` | Idioma: lo detecta, lo guarda y ofrece `L('español', 'English')` |
| `js/scenario-spain.js` | Todo el contenido de España: políticas, indicadores, grupos, partidos, provincias y sucesos |
| `js/scenario-spain-en.js` | Los textos del escenario en inglés, por identificador |
| `js/engine.js` | Simulación genérica: efectos, presupuesto, votantes, D'Hondt e investidura |
| `js/ui.js`, `js/charts.js` | Interfaz y gráficos SVG |
| `js/social.js` | Las publicaciones de «En las redes»: personajes, medios y plantillas |
| `js/social-en.js` | Las mismas publicaciones, en inglés |
| `vendor/` | d3-array, d3-geo, d3-composite-projections y topojson-client (ISC/BSD), y los límites provinciales de [es-atlas](https://github.com/martgnz/es-atlas) (© Instituto Geográfico Nacional, CC BY 4.0) |
| `fonts/`, `css/fonts.css` | Libre Franklin y Source Serif 4 (SIL Open Font License) |
| `assets/` | Icono y la imagen para compartir el enlace |
| `css/style.css` | Estilos (claro y oscuro) |

Para crear otro país basta con copiar `scenario-spain.js` y cambiar los datos: el motor no sabe nada de España.

Contacto: [hello@regalitogames.com](mailto:hello@regalitogames.com)
