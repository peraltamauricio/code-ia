// Guías paso a paso (pestaña "Paso a paso" de /guia).

export type Paso = { t: string; code?: string; tip?: string };
export type Guia = { id: string; icon: string; title: string; when: string; intro: string; pasos: Paso[] };

export const guias: Guia[] = [
  {
    id: "pinterest-js",
    icon: "❤️",
    title: "Corazones y modo oscuro en tu Pinterest",
    when: "Clase 7 · JavaScript",
    intro:
      "Vamos a hacer que tu Pinterest HAGA cosas: un corazón en cada imagen que se pinta al tocarlo y un botón de modo oscuro. Es copiar, pegar y entender qué hace cada parte.",
    pasos: [
      {
        t: "Abrí VS Code → Archivo → Abrir carpeta… y elegí la carpeta de tu Pinterest. A la izquierda tenés que ver tu index.html y tu style.css.",
      },
      {
        t: "Creá un archivo nuevo: clic derecho en el panel de la izquierda → Nuevo archivo → escribí script.js y Enter.",
        tip: "Si ChatGPT ya te había dado un script.js, usá ese y pegá el código nuevo al final.",
      },
      {
        t: "Conectá el script.js al HTML. Abrí index.html, bajá hasta el final y pegá esta línea justo ANTES de </body>:",
        code: `  <script src="script.js"></script>\n</body>`,
      },
      {
        t: "En el mismo index.html, pegá el botón de modo oscuro justo DESPUÉS de <body>:",
        code: `<body>\n  <button id="modo-oscuro">🌙 Modo oscuro</button>`,
      },
      {
        t: "Abrí script.js y pegá todo esto. Son 3 ideas: BUSCAR las imágenes, ESCUCHAR el click y HACER algo (cambiar el corazón).",
        code: `// 1. BUSCAR todas las imágenes de la página
const imagenes = document.querySelectorAll("img");

// A cada imagen le agregamos un corazón
imagenes.forEach((imagen) => {
  const caja = imagen.parentElement;
  caja.style.position = "relative";

  const corazon = document.createElement("button");
  corazon.textContent = "🤍";
  corazon.className = "corazon";
  caja.appendChild(corazon);

  // 2. ESCUCHAR el click en el corazón
  corazon.addEventListener("click", (evento) => {
    evento.preventDefault();

    // 3. HACER algo: si está blanco lo pinto, si está rojo lo despinto
    if (corazon.textContent === "🤍") {
      corazon.textContent = "❤️";
    } else {
      corazon.textContent = "🤍";
    }
  });
});

// MODO OSCURO: buscar el botón, escuchar el click, prender/apagar
const botonOscuro = document.querySelector("#modo-oscuro");

botonOscuro.addEventListener("click", () => {
  document.body.classList.toggle("oscuro");
});`,
      },
      {
        t: "Abrí style.css, bajá hasta el final y pegá esto (es cómo se VEN el corazón, el botón y el modo oscuro):",
        code: `/* Corazón arriba a la derecha de cada imagen */
.corazon {
  position: absolute;
  top: 10px;
  right: 10px;
  width: 40px;
  height: 40px;
  border: none;
  border-radius: 50%;
  background: white;
  font-size: 18px;
  cursor: pointer;
  z-index: 5;
}
.corazon:hover {
  transform: scale(1.15);
}

/* Cómo se ve la página en modo oscuro */
body.oscuro {
  background-color: #111;
  color: white;
}

/* Botón de modo oscuro, fijo abajo a la derecha */
#modo-oscuro {
  position: fixed;
  bottom: 20px;
  right: 20px;
  z-index: 100;
  padding: 12px 18px;
  border: none;
  border-radius: 999px;
  background: #e60023;
  color: white;
  font-size: 16px;
  cursor: pointer;
}`,
      },
      {
        t: "Guardá los 3 archivos (Ctrl+S en cada uno), abrí index.html en el navegador y refrescá con F5. Tocá un corazón: se pone rojo ❤️. Tocá \"Modo oscuro\": se oscurece la página.",
      },
      {
        t: "¿El logo o la foto de perfil también tienen corazón? Buscá en tu index.html cómo se llama la clase de tus tarjetas (por ejemplo class=\"pin\" o class=\"card\") y cambiá la primera línea del script así:",
        code: `const imagenes = document.querySelectorAll(".pin img");`,
        tip: "Cambiá pin por el nombre de TU clase, con el punto adelante, igual que en el CSS.",
      },
      {
        t: "¿No aparece nada? Revisá: 1) que guardaste los 3 archivos, 2) que la línea <script src=\"script.js\"> está antes de </body>, 3) que el archivo se llama script.js (todo en minúscula). Si sigue sin andar, apretá F12 → Console y leé el error en rojo.",
        tip: "Copiale el error a ChatGPT junto con tu script.js y pedile: \"explicame qué está mal como si tuviera 14 años\".",
      },
      {
        t: "✍️ AHORA A MANO (sin copiar y pegar): una alerta. Primero la más simple: escribí esta línea al principio de script.js, guardá y refrescá. ¿Qué pasa al abrir la página?",
        code: `alert("¡Bienvenido a mi Pinterest!");`,
        tip: "alert muestra un cartelito del navegador. Cambiale el texto y probá de nuevo.",
      },
      {
        t: "✍️ Ahora que la alerta salga al tocar un botón. Escribí a mano el botón en index.html (debajo del de modo oscuro):",
        code: `<button id="saludo">👋 Saludar</button>`,
      },
      {
        t: "✍️ Y en script.js, a mano, las 3 ideas de siempre: BUSCAR el botón, ESCUCHAR el click, HACER algo (la alerta). Cuando funcione, borrá el alert del principio así no sale cada vez que abrís la página.",
        code: `const saludo = document.querySelector("#saludo");

saludo.addEventListener("click", () => {
  alert("¡Hola! Gracias por visitar mi Pinterest");
});`,
        tip: "Ojo con lo que más se equivoca al escribir a mano: comillas, paréntesis y llaves que abren y cierran, y que el id del HTML (saludo) sea igual al del querySelector (#saludo).",
      },
      {
        t: "DESAFÍO: un contador de me gusta. Pegá esto en index.html, debajo del botón de modo oscuro:",
        code: `<p id="contador">❤️ 0 me gusta</p>`,
      },
      {
        t: "Y en script.js, reemplazá el pedazo del click del corazón por este (suma 1 al pintar y resta 1 al despintar):",
        code: `let meGusta = 0;
const contador = document.querySelector("#contador");

// ... y adentro del forEach, el click queda así:
  corazon.addEventListener("click", (evento) => {
    evento.preventDefault();
    if (corazon.textContent === "🤍") {
      corazon.textContent = "❤️";
      meGusta++;
    } else {
      corazon.textContent = "🤍";
      meGusta--;
    }
    contador.textContent = "❤️ " + meGusta + " me gusta";
  });`,
        tip: "Las dos primeras líneas (let meGusta y const contador) van al principio del script, arriba de todo.",
      },
      {
        t: "BONUS: hacé lo mismo en tu Spotify. Con el mismo script, cada tapa de playlist tiene su corazón. ¡Probalo!",
      },
    ],
  },
  {
    id: "proyecto",
    icon: "📁",
    title: "Arrancar un proyecto en VS Code",
    when: "Siempre que empieces algo nuevo",
    intro: "La receta para que el HTML, el CSS y el JS se encuentren entre sí.",
    pasos: [
      { t: "Creá una carpeta con el nombre del proyecto, sin espacios ni tildes (ej: mi-spotify)." },
      { t: "En VS Code: Archivo → Abrir carpeta… y elegila." },
      { t: "Creá tres archivos: index.html, style.css y script.js. Y una carpeta img/ para las fotos." },
      { t: "En index.html escribí ! y apretá Tab: aparece el esqueleto." },
      {
        t: "Conectá el CSS dentro del <head> y el JS al final del <body>:",
        code: `<head>\n  <link rel="stylesheet" href="style.css">\n</head>\n<body>\n  ...\n  <script src="script.js"></script>\n</body>`,
      },
      { t: "Guardá con Ctrl+S y abrí index.html en el navegador. Cada vez que cambies algo: Ctrl+S y F5.", tip: "Con la extensión Live Server se refresca solo." },
    ],
  },
  {
    id: "prompts",
    icon: "💬",
    title: "Pedirle código a la IA (bien)",
    when: "Clases 3 en adelante",
    intro: "La IA responde tan bien como le preguntes. Esta es la fórmula.",
    pasos: [
      { t: "Decí QUÉ querés: \"una página tipo Pinterest\"." },
      { t: "Decí CÓMO se ve: colores, secciones, estilo (\"oscuro, con tarjetas redondeadas\")." },
      { t: "Decí en QUÉ archivos: \"HTML, CSS y JS separados\"." },
      { t: "Pedí que te EXPLIQUE: \"explicame cada parte como si tuviera 14 años\"." },
      {
        t: "Ejemplo completo:",
        code: `Haceme una página tipo Pinterest sobre autos.\nQue tenga buscador arriba y un mosaico de 4 columnas.\nEstilo oscuro con tarjetas redondeadas.\nHTML y CSS en archivos separados.\nExplicame qué hace cada parte.`,
      },
      { t: "Si algo no anda, no digas solo \"no funciona\": contá qué esperabas, qué pasa y pegá el código o el error de la consola." },
    ],
  },
  {
    id: "js",
    icon: "⚡",
    title: "Hacer que un botón haga algo",
    when: "Clase 7",
    intro: "Las 3 líneas que vas a usar el 90% de las veces en JavaScript.",
    pasos: [
      { t: "En el HTML, poné el botón con un id:", code: `<button id="like">🤍</button>` },
      { t: "En script.js, buscalo:", code: `const like = document.querySelector("#like");` },
      {
        t: "Escuchá el click y hacé algo:",
        code: `like.addEventListener("click", () => {\n  like.textContent = "❤️";\n});`,
      },
      {
        t: "Para prender y apagar algo (modo oscuro, me gusta), usá toggle con una clase del CSS:",
        code: `// script.js\ndocument.body.classList.toggle("oscuro");\n\n/* style.css */\nbody.oscuro { background: black; color: white; }`,
      },
      { t: "¿No anda? Abrí F12 → Console. Si hay un error en rojo, te dice el archivo y la línea.", tip: "Probalo en el editor en vivo de /jugar antes de pasarlo a tu proyecto." },
    ],
  },
  {
    id: "github-repo",
    icon: "🐙",
    title: "Guardar tu portfolio en GitHub",
    when: "Clase 10",
    intro: "GitHub guarda tu código en internet. Vas a crear un repositorio (repo) llamado portfolio y subir tu carpeta con todos los proyectos.",
    pasos: [
      {
        t: "Antes de empezar, ordená tu carpeta así. Cada proyecto en su carpeta y con su index.html:",
        code: `portfolio/\n├── index.html      ← la página principal (podés pedírsela a la IA)\n├── presentacion/\n│   └── index.html\n├── spotify/\n│   ├── index.html\n│   └── style.css\n├── pinterest/\n└── juego/`,
        tip: "Los nombres, todo en minúscula y sin espacios ni tildes.",
      },
      { t: "Entrá a github.com y tocá «Sign up» (registrarse). Creá tu cuenta con un mail al que puedas entrar y confirmá el mail que te llega." },
      { t: "Arriba a la derecha tocá el botón «+» y elegí «New repository» (nuevo repositorio)." },
      { t: "En «Repository name» escribí portfolio. Dejalo en «Public» (público) y tocá el botón verde «Create repository»." },
      {
        t: "En la página que aparece, buscá el link «uploading an existing file» (subir un archivo existente) y tocalo.",
        tip: "Está en la frase «…or create a new file or upload an existing file».",
      },
      {
        t: "Abrí tu carpeta portfolio/ en el explorador de archivos, seleccioná TODO lo que hay ADENTRO (no la carpeta en sí) y arrastralo a la zona de GitHub.",
        tip: "Las carpetas también se pueden arrastrar. index.html tiene que quedar a la vista, no adentro de otra carpeta.",
      },
      { t: "Esperá a que termine de cargar y, abajo de todo, tocá el botón verde «Commit changes» (guardar cambios)." },
      { t: "¡Listo! Tu código ya está en GitHub. Copiá el link de tu repo (algo como github.com/tunombre/portfolio) y pasáselo a un compañero para que lo abra." },
      { t: "¿Cambiaste algo en tu compu? Entrá a tu repo, tocá «Add file» → «Upload files», arrastrá lo nuevo y volvé a tocar «Commit changes».", tip: "Con GitHub guardado, la clase que viene publicamos tu portfolio en internet con Netlify en un minuto." },
    ],
  },
  {
    id: "portfolio",
    icon: "💼",
    title: "Subir tus proyectos a la galería del taller",
    when: "Opcional · para la muestra",
    intro: "Tu portfolio es una página que junta todos tus proyectos del taller. Subís una carpeta por proyecto y se ve todo junto.",
    pasos: [
      { t: "Entrá al portal (code-ia-taller.vercel.app/portal) con tu nickname y tu contraseña.", tip: "Si no entrás con tu usuario, no vas a poder subir nada." },
      {
        t: "Ordená tus proyectos en carpetas, cada uno con su index.html adentro:",
        code: `portfolio/\n├── presentacion/\n│   └── index.html\n├── spotify/\n│   ├── index.html\n│   └── style.css\n├── pinterest/\n└── juego/`,
        tip: "El archivo principal de cada proyecto se llama index.html, todo en minúscula.",
      },
      { t: "Andá a «portfolio» en el menú de arriba y bajá hasta «Subí tus proyectos»." },
      { t: "Escribí el nombre del proyecto (por ejemplo Spotify) o tocá uno de los botones de abajo." },
      { t: "Tocá «📁 Subir carpeta del proyecto» y elegí la carpeta de ese proyecto (por ejemplo la carpeta spotify). Se suben el HTML, el CSS, el JS y las imágenes." },
      { t: "Repetí los pasos 4 y 5 con cada proyecto: presentación, Spotify, Pinterest, juego…" },
      { t: "Tocá «👀 Ver mi página de portfolio»: ahí se ven todos tus proyectos juntos, cada uno con su vista previa. Tocá uno para abrirlo." },
      { t: "Entrá a «alumnos» en el menú y comprobá que tu tarjeta aparezca en la galería.", tip: "Si un proyecto no se ve bien, casi siempre es una imagen con otro nombre o una ruta que empieza con C:\\. Pedile una pista a la IA." },
    ],
  },
  {
    id: "deploy-netlify",
    icon: "🚀",
    title: "Subir tu portfolio a internet con Netlify",
    when: "Clase 11",
    intro: "Netlify publica tu carpeta gratis con un link propio. No hace falta GitHub: arrastrás la carpeta y listo.",
    pasos: [
      { t: "Checklist antes de subir: el archivo principal se llama index.html (todo en minúscula), las imágenes y los proyectos están adentro de la carpeta y ningún link empieza con C:\\." },
      {
        t: "Armá la carpeta portfolio/ así. El index.html tiene que estar directamente adentro, no dentro de otra carpeta (si no tenés uno, pedile a la IA: «haceme un index.html con links a mis proyectos spotify/, pinterest/ y juego/»):",
        code: `portfolio/\n├── index.html\n├── img/\n├── spotify/\n│   └── index.html\n├── pinterest/\n│   └── index.html\n└── juego/\n    └── index.html`,
        tip: "Si el index.html queda dentro de otra carpeta, Netlify muestra «Page not found».",
      },
      { t: "Abrí portfolio/index.html con doble clic y probá que todo ande (links, imágenes, botones) ANTES de subirlo." },
      { t: "Entrá a netlify.com y tocá «Sign up» (registrarse). Creá tu cuenta con un mail al que puedas entrar (o con Google) y confirmá el mail si te lo pide." },
      { t: "Si ya tenés tu repositorio portfolio en GitHub, podés publicar directo desde ahí: «Add new site» → «Import an existing project» → «GitHub» → elegí tu repo portfolio → «Deploy». Si no, seguí con los pasos de abajo.", tip: "Con este camino, cada vez que cambies algo en GitHub el sitio se actualiza solo." },
      {
        t: "Una vez adentro, buscá «Add new site» (agregar sitio) y elegí «Deploy manually» (publicar a mano).",
        tip: "Si los botones tienen otro nombre, buscá la opción que dice «Drag and drop» (arrastrar y soltar). También podés entrar directo a app.netlify.com/drop.",
      },
      { t: "Arrastrá la carpeta portfolio/ ENTERA (no el index.html suelto) a la zona punteada." },
      { t: "Esperá unos segundos hasta que diga que está publicado («Published»). Te da un link como nombre-raro-123.netlify.app. ¡Ya está en internet! 🎉" },
      {
        t: "Cambiale el nombre al link: Site configuration → Change site name → escribí algo como tunombre-portfolio → Save. Tu link queda tunombre-portfolio.netlify.app.",
        tip: "Solo se pueden usar minúsculas, números y guiones. Si el nombre ya está usado, probá con otro.",
      },
      { t: "Abrí tu link desde el celular y mandáselo a alguien de tu familia para que lo vea." },
      { t: "¿Cambiaste algo? Volvé a tu sitio en Netlify, entrá a la pestaña «Deploys» y arrastrá otra vez la carpeta portfolio/. Se actualiza en segundos." },
      { t: "¿No se ven las imágenes o un link da error? Casi siempre es una ruta: revisá las mayúsculas (Foto.JPG no es igual a foto.jpg) y que cada archivo esté adentro de la carpeta.", tip: "Copiale el problema a la IA junto con tu código y pedile: «explicame qué está mal como si tuviera 14 años»." },
    ],
  },
  {
    id: "deploy-vercel",
    icon: "🔺",
    title: "Opción B: subir tu página con GitHub + Vercel",
    when: "Clase 11 · para los que quieran más",
    intro: "Dos pasos: guardás tu proyecto en GitHub y Vercel lo publica con un link propio. Gratis.",
    pasos: [
      { t: "Checklist antes de subir: el archivo principal se llama index.html (minúscula), las imágenes están dentro de la carpeta y las rutas no empiezan con C:\\." },
      { t: "PASO 1 · GITHUB. Creá una cuenta en github.com (con un mail al que puedas entrar)." },
      { t: "Botón + (arriba a la derecha) → New repository. Nombre: portfolio. Dejalo en Public y tocá Create repository." },
      { t: "Tocá \"uploading an existing file\" y arrastrá TODO lo que hay ADENTRO de tu carpeta portfolio/ (no la carpeta en sí: index.html tiene que quedar a la vista).", tip: "Si arrastrás la carpeta entera, Vercel no encuentra el index.html." },
      { t: "Abajo, tocá Commit changes. Tu código ya está guardado en GitHub." },
      { t: "PASO 2 · VERCEL. Entrá a vercel.com → Sign Up → Continue with GitHub (usás la misma cuenta)." },
      { t: "Add New… → Project. En la lista aparece tu repositorio portfolio: tocá Import." },
      { t: "En Framework Preset dejá Other. No toques nada más y tocá Deploy." },
      { t: "Esperá unos segundos: aparece el festejo 🎉 y tu link, tipo portfolio-tunombre.vercel.app. ¡Ya está en internet!" },
      { t: "Abrí el link desde el celular para comprobar que anda." },
      { t: "¿Cambiaste algo? Subí los archivos nuevos a GitHub (Add file → Upload files → Commit) y Vercel actualiza la página solo en unos segundos.", tip: "Así se publica también este sitio del taller." },
    ],
  },
  {
    id: "errores",
    icon: "🩺",
    title: "Cuando algo no anda",
    when: "Siempre",
    intro: "Los 6 errores más comunes del taller y cómo encontrarlos.",
    pasos: [
      { t: "El CSS no se aplica → ¿el <link> dice el mismo nombre que el archivo? ¿guardaste los dos con Ctrl+S?" },
      { t: "La imagen no se ve → revisá la ruta y las mayúsculas: Foto.JPG no es igual a foto.jpg." },
      { t: "Una clase no toma estilo → en CSS lleva punto (.tarjeta), en el HTML no (class=\"tarjeta\")." },
      { t: "Todo lo de abajo se rompió → falta cerrar una etiqueta (</div>, </p>) o una llave } en el CSS." },
      { t: "El botón no hace nada → F12 → Console. ¿Hay error en rojo? ¿El script.js está linkeado?" },
      { t: "Copiá el error de la consola y pasáselo a la IA junto con tu código. Es el mejor prompt para arreglar algo.", tip: "Practicá en /jugar → Cazá el bug." },
    ],
  },
];
