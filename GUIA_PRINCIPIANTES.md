# Guía para principiantes: instalar, ejecutar y publicar Rocket Flight Simulator

Esta guía explica cada paso sin suponer conocimientos de programación. Si algo no aparece como se describe, consulta la sección **Problemas habituales** al final.

---

## Parte 1. Preparación

### 1.1 Programas que necesitas

1. **Node.js** (obligatorio): es el programa que ejecuta la aplicación en tu ordenador.
2. **Un editor de texto** (opcional, recomendado): **Visual Studio Code** (gratuito), para ver y modificar archivos.
3. **Cuenta de GitHub** (para publicar): gratuita.

### 1.2 Instalar Node.js

1. Abre tu navegador y ve a **https://nodejs.org**.
2. Pulsa el botón de la versión **LTS** (la recomendada). Descargará un instalador.
3. Abre el instalador descargado y pulsa **Siguiente** en todas las pantallas, sin cambiar nada.
4. Cuando termine, **reinicia el ordenador**. Es importante para que el sistema reconozca el programa.

Comprueba que se instaló:

- **Windows:** pulsa la tecla `Windows`, escribe `cmd` y pulsa `Intro`. Se abre una ventana negra (la *terminal*). Escribe `node -v` y pulsa `Intro`.
- **Mac:** pulsa `Cmd + Espacio`, escribe `Terminal` y pulsa `Intro`. Escribe `node -v` y pulsa `Intro`.

Debe aparecer un número como `v22.11.0`. Si aparece un error, repite la instalación y reinicia.

### 1.3 Descargar y descomprimir el proyecto

1. Descarga el archivo **rocket-flight-simulator.zip** en tu ordenador. Normalmente aparece en la carpeta **Descargas**.
2. Haz doble clic en el ZIP para descomprimirlo:
   - **Windows:** clic derecho sobre el archivo → **Extraer todo…** → **Extraer**.
   - **Mac:** doble clic sobre el archivo. Aparecerá una carpeta con el mismo nombre.
3. Debes tener una carpeta llamada **rocket-flight-simulator**. Muévela a un lugar fácil de encontrar, por ejemplo el Escritorio o Documentos.

Dentro de esa carpeta deben verse archivos como `index.html`, `package.json`, `README.md` y las carpetas `src` y `tests`.

**Error habitual:** si dentro de la carpeta aparece otra carpeta con el mismo nombre (`rocket-flight-simulator/rocket-flight-simulator`), entra en la interior. Debe verse `package.json` al abrirla.

---

## Parte 2. Ejecución local

### 2.1 Abrir la terminal en la carpeta del proyecto

- **Windows:**
  1. Abre la carpeta **rocket-flight-simulator** con el explorador de archivos.
  2. Haz clic en la barra de direcciones (arriba), borra lo que hay y escribe `cmd`. Pulsa `Intro`.
  3. Se abre una terminal ya situada en la carpeta correcta.
- **Mac:**
  1. Abre la aplicación **Terminal**.
  2. Escribe `cd ` (con un espacio al final) y arrastra la carpeta **rocket-flight-simulator** dentro de la ventana de la terminal.
  3. Pulsa `Intro`.

Para comprobar que estás en la carpeta correcta, escribe `dir` (Windows) o `ls` (Mac) y pulsa `Intro`. Debe aparecer `package.json`.

### 2.2 Instalar las dependencias

Copia y pega este comando y pulsa `Intro`:

```
npm install
```

- Tarda entre uno y dos minutos.
- Al terminar debe aparecer un mensaje similar a `added 30 packages`.
- Este paso solo se hace la primera vez, o cuando cambien las dependencias.

### 2.3 Iniciar la aplicación

Copia y pega:

```
npm run dev
```

En la terminal debe aparecer algo parecido a esto:

```
  VITE v5.4.21  ready in 300 ms

  ➜  Local:   http://localhost:5173/
```

### 2.4 Abrir la aplicación en el navegador

1. Abre Chrome, Edge, Firefox o Safari.
2. En la barra de direcciones escribe **http://localhost:5173** y pulsa `Intro`.
3. Verás el simulador. Pulsa **Iniciar simulación** para ejecutar un lanzamiento con los valores de ejemplo.

Para probar en el móvil de la misma red Wi-Fi, consulta a un técnico o a tu proveedor de hosting; en esta guía se usa solo el ordenador.

### 2.5 Detener y volver a iniciar

- **Detener:** haz clic en la terminal y pulsa `Ctrl + C` (en Mac, `Control + C`). Escribe `S` si pregunta algo y pulsa `Intro`.
- **Volver a iniciar:** escribe `npm run dev` y pulsa `Intro`. No hace falta volver a instalar.
- **Cerrar sin detener:** puedes cerrar la ventana de la terminal; el servidor deja de funcionar.

### 2.6 Ejecutar las pruebas (opcional)

```
npm test
```

Al final debe aparecer `# pass 13` y `# fail 0`. Si aparece algún número distinto de cero en `fail`, copia el mensaje y pídele ayuda a Claude.

---

## Parte 3. Publicación en GitHub

GitHub es el lugar donde se guarda el código. Un repositorio **privado** solo lo ven tú y las personas que invites.

### 3.1 Crear una cuenta

1. Ve a **https://github.com** y pulsa **Sign up**.
2. Introduce correo, contraseña y nombre de usuario. Confirma tu correo cuando llegue.

### 3.2 Crear un repositorio privado

1. Con la sesión iniciada, pulsa el botón **+** arriba a la derecha y elige **New repository**.
2. En **Repository name** escribe `rocket-flight-simulator`.
3. Selecciona **Private**.
4. **No** marques ninguna casilla de *Add a README* ni *.gitignore*. El proyecto ya tiene esos archivos.
5. Pulsa **Create repository**.

### 3.3 Subir el proyecto

La forma más sencilla para principiantes es **GitHub Desktop**:

1. Descárgalo de **https://desktop.github.com** e instálalo. Inicia sesión con tu cuenta de GitHub.
2. Ve a **File → Add local repository…** y elige la carpeta **rocket-flight-simulator**.
   - Si indica que no es un repositorio Git, pulsa **create a repository** y confirma. Asegúrate de que no se incluya la carpeta `node_modules`; el archivo `.gitignore` ya lo excluye.
3. Escribe un mensaje en **Summary**, por ejemplo `Versión inicial`, y pulsa **Commit to main**.
4. Pulsa **Publish repository**. Desmarca **Keep this code private** solo si quieres que sea público (no recomendado). Pulsa **Publish repository**.

Comprobación: entra en `https://github.com/TU-USUARIO/rocket-flight-simulator`. Deben verse `index.html`, `src`, `tests` y `README.md`. **No** debe verse la carpeta `node_modules`.

### 3.4 Actualizar el proyecto cuando Claude modifique el código

1. Sustituye los archivos de tu carpeta local por los nuevos, o pega las modificaciones que te indique Claude.
2. Abre GitHub Desktop: verás la lista de cambios.
3. Escribe un resumen corto, por ejemplo `Añade gráfica de empuje`, y pulsa **Commit to main**.
4. Pulsa **Push origin**.
5. Revisa en la web de GitHub que aparece el cambio.

---

## Parte 4. Publicación web

Usaremos **Vercel**, que publica automáticamente cada vez que subes cambios a GitHub. Otra opción equivalente es **Cloudflare Pages**; los pasos son muy parecidos.

### 4.1 Conectar el repositorio con Vercel

1. Ve a **https://vercel.com** y pulsa **Sign Up**. Elige **Continue with GitHub** y autoriza el acceso.
2. Pulsa **Add New… → Project**.
3. En la lista de repositorios, busca **rocket-flight-simulator** y pulsa **Import**.
   - Si no aparece, pulsa **Adjust GitHub App Permissions** y concede acceso a ese repositorio.

### 4.2 Configurar la compilación

Vercel detecta automáticamente que es un proyecto Vite. Comprueba estos valores:

| Campo | Valor |
|---|---|
| Framework Preset | Vite |
| Build Command | `npm run build` |
| Output Directory | `dist` |
| Install Command | `npm install` |

Pulsa **Deploy** y espera uno o dos minutos. Al terminar aparecerá la palabra **Congratulations** y una imagen.

### 4.3 Obtener el enlace

1. Pulsa **Continue to Dashboard**.
2. Verás un enlace parecido a `https://rocket-flight-simulator-xxxx.vercel.app`. Ese es el enlace de tu aplicación.
3. Ábrelo en el navegador para comprobar que funciona.

### 4.4 Actualizar la web

No hay que hacer nada más: cada vez que hagas **Push origin** en GitHub Desktop, Vercel publica la nueva versión en un par de minutos. En el panel de Vercel, pestaña **Deployments**, puedes ver el estado.

### 4.5 Cloudflare Pages (alternativa)

1. Entra en **https://dash.cloudflare.com**, ve a **Workers & Pages → Create → Pages → Connect to Git**.
2. Selecciona el repositorio y pulsa **Begin setup**.
3. Configura: **Framework preset** *Vite*, **Build command** `npm run build`, **Build output directory** `dist`.
4. Pulsa **Save and Deploy**.

### 4.6 Privacidad: repositorio privado frente a web privada

- **Un repositorio privado** oculta el **código fuente** en GitHub. No oculta la **aplicación publicada**: cualquiera con el enlace puede usar el simulador.
- Para **restringir el acceso a la web**, debes configurarlo en el servicio de alojamiento. Las opciones cambian con los planes y con el tiempo, así que consulta la documentación actual de tu servicio. En general:
  - **Vercel:** la protección de despliegues (contraseña o acceso con cuenta) depende del plan; busca *Deployment Protection* en su documentación.
  - **Cloudflare:** **Cloudflare Access** (parte de Zero Trust) permite exigir inicio de sesión a tu correo. Suele ser gratuito para pocos usuarios, pero requiere configuración.
- Si el simulador no contiene datos sensibles, la protección del enlace puede no ser necesaria.

---

## Parte 5. Mantener el proyecto y volver a trabajar con Claude Code

### 5.1 Qué es Git

Git guarda un **historial** de cambios. Cada *commit* es una foto del proyecto con un mensaje. Así puedes volver atrás si algo sale mal. GitHub Desktop lo gestiona por ti.

### 5.2 Flujo habitual

1. Abre el proyecto en GitHub Desktop **antes** de empezar.
2. Trabaja con Claude Code o con Claude en el chat y aplica los cambios en la carpeta.
3. En GitHub Desktop revisa la lista de cambios.
4. Escribe un resumen y pulsa **Commit to main**.
5. Pulsa **Push origin**. Vercel publica la nueva versión automáticamente.

### 5.3 Volver a una versión anterior

En GitHub Desktop, pestaña **History**, haz clic derecho sobre el commit deseado y elige **Revert Changes in Commit**. Después, pulsa **Push origin**.

### 5.4 Trabajar con Claude Code

Para retomar el proyecto con Claude Code:

1. Abre la carpeta **rocket-flight-simulator** en la aplicación o terminal de Claude Code.
2. Indica qué quieres cambiar, por ejemplo: "Añade una gráfica de empuje frente al tiempo".
3. Ejecuta `npm test` y `npm run build` para verificar los cambios.
4. Haz commit y push como en el apartado 5.2.

No es necesario reconstruir el proyecto desde cero: el historial de Git conserva todo lo anterior.

---

## Problemas habituales

| Síntoma | Solución |
|---|---|
| `node` o `npm` no se reconoce como comando | Reinstala Node.js y reinicia el ordenador. |
| `npm install` falla por permisos (Mac) | Ejecuta `sudo npm install` y escribe la contraseña de tu usuario. |
| La página no carga en localhost:5173 | Comprueba que la terminal sigue abierta con `npm run dev` y que escribiste bien la dirección. |
| Aparece "Error al cargar el módulo" | Detén el servidor (`Ctrl + C`), ejecuta `npm install` y luego `npm run dev`. |
| El simulador muestra un mensaje en rojo | Son errores de datos (por ejemplo, masa negativa). Corrige el valor indicado. |
| Aparece un aviso en amarillo | Es una advertencia, no un error. Por ejemplo, un cohete con TWR menor que 1 no puede despegar. |
| Vercel marca el despliegue como fallido | Abre el registro (*Build Logs*) y copia el último mensaje de error a Claude. Comprueba que el *Output Directory* sea `dist`. |
| GitHub Desktop no muestra cambios | Comprueba que guardaste los archivos y que estás en la carpeta correcta. |

## Comprobar que todo funciona

- En la terminal, `npm run build` debe terminar con `✓ built in ...` y crear la carpeta `dist`.
- En el navegador, al pulsar **Iniciar simulación** aparecen resultados, la animación y las gráficas.
- En GitHub, el repositorio aparece como **Private**.
- En Vercel, el estado del último despliegue es **Ready**.
