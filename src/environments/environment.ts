export const environment = {
  production: false,
  ENABLE_SERVICE_WORKER: false,

  ZIMA_CORE_API: '/zima-core-api',
  ZIMA_PROCESOS_API: '/zima-procesos-api',
  ZIMA_BIOMETRIA_API: '/zima-biometria-api',
  ZIMA_TRAMITES_API: '/zima-tramites-api',
  ZIMA_REPORTE_API: '/zima-reporte-api',
  ZIMA_NORMATIVA_API: '/zima-normativa-api',
  ZIMA_DIGITAL_API: '/zima-digital-api',

  ZIMA_DESKTOP_WS_IMPRESORA: 'ws://localhost:8115/zima-desktop-api/ws/impresora',
  ZIMA_DESKTOP_WS_HUELLA_ENROLA: 'ws://localhost:8115/zima-desktop-api/ws/huella/enrolar',
  ZIMA_DESKTOP_WS_HUELLA_CAPTURA: 'ws://localhost:8115/zima-desktop-api/ws/huella/capturar',

  isbackendjava: true,
  isjwt: true,
  ccanal: 'OFI',
  encriptar: false,
  ismovil: false,
  encript_k: 'MTIwOTRqZHl1cjQ1ZGZoc3BsYWtzc2RuaGd0cndvbzI=',
  encript_v: 'MjgxMWRhMjIzNzdkNjJmYw==',
  isMultiTab: true,
  maxTabs: 8,
  skipLocationChange: true,
  //parametro para cambiar el login del zima al antiguo
  habilitaLoginAnterior: false,
  //parametros para digitalizacion de documentos
  TVIS_DIG_DOCUMENTO: true,
  TPLA_DIG_DOCUMENTO: true,
  TCAR_DIG_DOCUMENTO: true,
  TTCR_DIG_DOCUMENTO: true,
  //Parametro para la compresion de imagenes
  sizeLimitKB: 20, //Limite de tamaño en KB
  escalaImagen: 70, //Escala de la imagen en porcentaje
  calidadImagen: 40, //Calidad de la imagen en porcentaje
  maxSizeFileFlujoPDF: 10, //Tamaño maximo de archivo PDF en MB para el flujo de credito. Cambiado de 2 a 10 
  maxSizeFileFlujoExtraerPDF: 10, //Tamaño maximo de archivo PDF en MB para el flujo de credito
  maxSizeFilePDF: 5, //Tamaño maximo de archivo PDF en MB
  ZIMA_DESKTOP_WS_PDF: 'ws://localhost:9095/ws/api', //URL del servidor de compresion de PDF
  ZIMA_DESKTOP_WS_PDF_V1: 'ws://localhost:8115/zima-desktop-api/ws/api', //URL del servidor de compresion de PDF
};
