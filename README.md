# Rocket Flight Simulator

Simulador web 2D de lanzamientos de cohetes. Introduces los parámetros del vehículo y las condiciones de lanzamiento, y la aplicación calcula la trayectoria mediante integración numérica (RK4) y la muestra animada, con resultados y gráficas de telemetría.

> Para una guía paso a paso pensada para personas sin experiencia en programación, consulta **GUIA_PRINCIPIANTES.md**.

## Requisitos

- Node.js 18 o superior (recomendado: versión LTS, 22 o superior).
- Un navegador moderno (Chrome, Edge, Firefox o Safari).

## Comandos

| Comando | Qué hace |
|---|---|
| `npm install` | Instala las dependencias (Vite). Solo hace falta la primera vez. |
| `npm run dev` | Arranca el servidor de desarrollo en http://localhost:5173 |
| `npm test` | Ejecuta las pruebas automatizadas del motor físico |
| `npm run build` | Genera la versión de producción en la carpeta `dist/` |
| `npm run preview` | Sirve localmente la carpeta `dist/` para comprobarla |

## Estructura

```
rocket-flight-simulator/
├── index.html              Página principal y formulario
├── styles.css              Estilos (tema oscuro, adaptable a móvil)
├── package.json            Scripts y dependencias
├── src/
│   ├── main.js             Orquestación: formulario, simulación, reproducción
│   ├── physics/
│   │   ├── engine.js       Motor físico: validación, modelo, RK4, resultados
│   │   └── trace.js        Consulta de la traza en un instante (interpolación)
│   └── ui/
│       ├── form.js         Lectura del formulario y mensajes
│       ├── results.js      Tablas de resultados y estado instantáneo
│       ├── scene.js        Visualización 2D en canvas (zoom, desplazamiento, referencias)
│       ├── view.js         Formato de altitud y distancias, escalas de la cuadrícula
│       └── charts.js       Gráficas de telemetría en canvas
└── tests/
    ├── engine.test.js      Pruebas del motor
    ├── trace.test.js       Pruebas de la interpolación
    └── view.test.js        Pruebas de formato y escalas de la visualización
```

## Visualización 2D

- Trayectoria completa en trazo discontinuo y tenue; el tramo recorrido aparece en azul.
- Apogeo e impacto siempre visibles como referencias.
- Línea de Kármán (100 000 m) como referencia visual discontinua. No es un límite: el motor no la usa.
- Cuadrícula con escalas legibles que se adaptan al zoom.
- Altitud: metros por debajo de 1 000 m; por encima, km y m a la vez.
- Zoom con botones o con la rueda del ratón (anclado al cursor), desplazamiento arrastrando la gráfica y botón *Ajustar vista*.

## Principio de diseño

El motor físico no conoce la interfaz. Devuelve una traza temporal y los resultados; la animación, las gráficas y la lectura de valores solo muestran esos datos. Así la animación refleja siempre los cálculos reales.

## Modelo físico y limitaciones

- Integración RK4 con paso fijo de 0,01 s. El paso se recorta para caer exactamente en el fin de combustión.
- Empuje por motor multiplicado por el número de motores. Consumo `ṁ = F / (Isp · g₀)`.
- El motor se detiene al agotarse el propelente o al cumplirse el tiempo de combustión.
- Dirección del empuje fija en el espacio inercial. No hay *gravity turn* ni control de actitud.
- Gravedad constante (no varía con la altitud).
- Atmósfera exponencial con altura de escala de 8500 m a partir de la densidad inicial.
- Arrastre cuadrático opuesto a la velocidad.
- La calculadora parabólica ideal es una referencia independiente. No sustituye a la simulación.

## Pruebas

`npm test` comprueba: la trayectoria balística frente a las fórmulas ideales (H, T, R), el consumo y balance de masa (incluido un caso con el corte de combustión entre pasos), que la resistencia reduce el alcance, que la simulación termina en impacto, las validaciones de entrada, la interpolación de la traza, la velocidad real en el punto de impacto y el rechazo de pasos de integración inválidos.

## Licencia

Uso privado.


### Corrección de lectura de longitud

El campo de longitud utiliza internamente el nombre `rocketLength` para evitar la colisión con la propiedad `length` de `HTMLFormControlsCollection`. La aplicación sigue entregando ese valor al motor físico como `length`.
