
# Zima IT

Configuración para la modificación de estilos por proyecto.

## Pasos

Creado la base del proyecto, esta es su estructura

```bash
  - src
   -- app
    --- components
   -- assets
    --- i18n
    --- sass
    --- theme
    --- zima
   -- environments
```

En el archivo *** angular.json ***, se debe crear la estructura del proyecto, ejemplo: 
```bash
- "projects": {
        "daquilema": {},
        "zima": {}
    }
```
cada archivo apunta a ruta de estilos

```bash
"styles": [
    "src/assets/theme/daquilema/styles.scss"
]
```

La configuracion del archivo styles.scss de cada estructura es la siguiente:
```bash
- /* You can add global styles to this file, and also import other style files */
    $gutter: .25rem; //for primeflex grid system

    /* PrimeNG */
    @import "../../../../node_modules/primeng/resources/primeng.min.css";
    @import "../../../../node_modules/primeflex/primeflex.scss";
    @import "../../../../node_modules/primeicons/primeicons.css";

    /* Quill Text Editor for p-editor */
    @import "../../../../node_modules/quill/dist/quill.core.css";
    @import "../../../../node_modules/quill/dist/quill.snow.css";

    /* Prisma */
    @import "../../../../node_modules/prismjs/themes/prism-coy.css";

    /* Material Icons */
    @import 'material-icons/iconfont/material-icons.css';

    /* Font Awesome Icons */
    @import "../../../../node_modules/font-awesome/css/font-awesome.css";

    /* Ngx Spinner */
    @import "../../../../node_modules/ngx-spinner/animations/ball-scale-multiple.css";

    /* Theme Perzonalizado */
    @import "./theme/theme-light.scss";

    /* Layout Perzonalizado */
    @import "./layout/layout-light.scss";

```

Este archivo tiene comentarios de que esta perzonalizado.

Por cada tema se estrutura en la ruta *** src/assets/theme ***, se tiene lo siguiente:
Ejemplo
```bash
  --- daquilema --> Nombre de la empresa
    -- images --> archivos multimedia perzonalizados
    -- layout --> Menu, Topbar, y Layout perzonalizados
    -- theme ---> Tema claro y obscuro, definicio de la paleta de colores para el sistema.
      - styles.scss  ---> archivo que contiene la union de todo lo referenciado
  --- zima --> Nombre de la empresa  
```

Para compilar el proyecto ejeutar los siguiente comandos:

```bash
Primer comando
- ng serve nombre-proyecto
o
- node --max_old_space_size=8048 ./node_modules/@angular/cli/bin/ng serve nombre-proyecto
o
- npm run start

Segundo comando
- ng build --project=nombre-proyecto --configuration=production

```

Consideraciones:

```bash
- nombre-proyecto: Se debe poner el nombre del proyecto definido en el angular.json, ejemplo (daquilema)
```


