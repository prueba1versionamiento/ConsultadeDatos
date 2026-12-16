
import { VerificaAutorizacionLoadService } from './cima-lib-verificaAutorizacionLoad.service';
import { Injectable, signal, WritableSignal } from '@angular/core';
import { Router, Route } from '@angular/router';

import { ConfirmationService } from 'primeng/api';
import { MenuItem, SelectItem } from 'primeng/api';
import { VerificaAutorizacionService } from './cima-lib-verificaAutorizacion.service';
import { DtoServicios } from './cima-lib-dto.servicios';
import { Message } from '../Message';
import { v4 as uuidv4 } from 'uuid';
import { NgxSpinnerService } from "ngx-spinner";

declare var $: any;

@Injectable({
  providedIn: 'root',
})
export class AppService {
  public modelo: any = {};
  /**Objeto que contine mensajes aplicativos. */
  msgs: Message[] = [];
  /**Menu asociado a un rol del usuario.*/
  lmenu: any = [];
  /**false, indica que el usuario no ingresa a la aplicacion, true el usuario esta en la aplicacion y se muestra el menu.*/
  public login = false;

  /**Varible que valida la la clave del otp*/
  public validarotp = false;

  /**Varible que valida la el cambio del password*/
  public cambiopassword = false;

  /**Varible de referencia al componente de cambio de password*/
  public cambiocontraseniacomponent: any;

  /**Lista de roles del usuario.*/
  public lrolesusuario: any[] = [{ label: '...', value: null }];
  /**Codigo de rol activo*/
  public crol: any;
  /**Nombre de rol activo*/
  public nrol: any;
  /** Menu asociado al rol */
  menu: MenuItem[];
  /** Rutas asociados al rol */
  rutas: any;

  public rBusqueda: any[] = [];

  public nbusqueda = '';

  muestraRoles = false;

  muestraUserInfo = false;

  muestraBusqueda = false;

  public titulopagina = '';

  public titulopaginanormal = '';

  public tabs = {};

  public maxTabs = 0;

  public isMultiTab;

  public tabSeleccionado: any = null;

  public tabIndex: WritableSignal<number> = signal(0);

  public theme = '';

  public meses = new Array(null, 'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre');

  public diassemana = new Array(null, 'Lunes', 'Martes', 'Miercoles', 'Jueves', 'Viernes', 'Sabado', 'Domingo');

  private lcolores = [
    '#36A2EB',
    '#FFCE56',
    '#9CCC65',
    '#ffff66',
    '#239B56',
    '#2471A3',
    '#B7950B',
    '#2E4053',
    '#66ff66',
    '#996633',
    '#0033cc',
    '#ff9900',
    '#cc6600',
    '#33cccc',
    '#336699',
    '#669999',
    '#339933',
    '#BA4A00',
  ];


  /**Rutas por defecto**/
  public appRutasDefecto: any[] = [
  ];

  /**Rutas por defecto movil**/
  public appRutasDefectoMovil: any[] = [
  ];

  /** Menu por defecto */
  public menuPorDefecto: any[] = [];

  /** Variable que alamcena los roles filtrados */
  filtroRoles: any[] = [];

  /** Variable que almacena el nombre del rol a buscar */
  nbusquedaRol: string = '';

  constructor(public router: Router, public dtoServicios: DtoServicios, public confirmationService: ConfirmationService, public spinner: NgxSpinnerService) {
  }

  public aumentarZoom(event: any = null) {
    //document.body.style.zoom = String(Number(document.body.style.zoom === '' ? 1 : document.body.style.zoom) + 0.1);
    if (event !== null && event !== undefined) {
      event.preventDefault();
    }
  }

  public disminuirZoom(event: any = null) {
    //document.body.style.zoom = String(Number(document.body.style.zoom === '' ? 1 : document.body.style.zoom) - 0.1);
    if (event !== null && event !== undefined) {
      event.preventDefault();
    }
  }

  /**Metodo que se ejecuta en el bootstrap de la aplicacion, o al salir de la aplicacion. */
  public async salir(event: any = null) {
    this.msgs = [];
    if (event !== null && event !== undefined) {
      event.preventDefault();
    }
    const respuesta = await this.dtoServicios.logout(true);
    if (respuesta) {
      this.cerrarTabs();
      // this.login = false;
      if (this.dtoServicios.config.useKeycloak) {
        this.router.navigate(['/loginV3'], { skipLocationChange: this.dtoServicios.skipLocationChange });
      } else {
        console.log('Logout exitoso, redirigiendo a loginV2');
        this.router.navigate(['/loginV2'], { skipLocationChange: this.dtoServicios.skipLocationChange });
      }

    }

    return respuesta;
  }

  /**Metodo que se ejecuta en el bootstrap de la aplicacion, o dar la ruta hacia cambio de password. */
  public cambioPassword(event: any = null): void {
    this.msgs = [];

    const opciones = {};
    opciones['mod'] = 2;
    opciones['tran'] = 10;
    opciones['tit'] = '2-10 CAMBIO DE CONTRASEÑA';
    opciones['cre'] = true;
    opciones['edi'] = true;
    opciones['eli'] = false;
    opciones['ac'] = false;
    opciones['path'] = '2-10';

    this.cargarPagina('2-10', null, opciones);

    if (event !== null && event !== undefined) {
      event.preventDefault();
    }
  }

  // Lista de datos roles de usuario a utlizar en la pagina.
  public llenarRolesUsuario(lroles: any): void {
    this.lrolesusuario = [];
    for (const i in lroles) {
      if (lroles.hasOwnProperty(i)) {
        const reg = lroles[i];
        this.lrolesusuario.push({ label: reg.name, value: reg.id, icon: reg.icon, color: reg.color });
      }
    }
    if (this.lrolesusuario != null && this.lrolesusuario.length > 0) {
      this.crol = this.lrolesusuario[0].value;
      this.nrol = this.lrolesusuario[0].label;
    }

    this.filtroRoles = [...this.lrolesusuario];
  }

  /**Invoca al core para realizar login de la aplicacion. */
  public consultarMenu(esmantenersesion = false) {
    this.titulopagina = '';
    this.titulopaginanormal = '';

    if (!esmantenersesion) {
      this.cerrarTabs();
    }

    this.msgs = [];
    const rqConsulta: any = new Object();
    rqConsulta.CODIGOCONSULTA = 'MENU';
    rqConsulta.crol = this.crol;
    rqConsulta.angular = 'Y'; // para que reorne el menu en formato json
    rqConsulta.cmodulo = '2';
    rqConsulta.ctransaccion = '2';
    if (this.dtoServicios.config.ismovil) {
      rqConsulta['s'] = this.dtoServicios.device.uuid || this.dtoServicios.serialprueba;
    }
    this.spinner.show();
    this.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: 0, baseurl: '' })
      .subscribe({
        next: resp => {
          this.spinner.hide();
          if (esmantenersesion) {
            return;
          }

          if (!this.dtoServicios.config.ismovil) {
            this.manejaRespuestaMenu(resp);
          } else {
            this.manejaRespuestaMenuMovil(resp);
          }

          this.nbusqueda = null;
          this.rBusqueda = [];
          setTimeout(() => {
            this.filtroRoles = [...this.lrolesusuario];
          }, 100);

        },
        error: error => {
          this.spinner.hide();
          this.dtoServicios.manejoError(null, error);
        }
      });
  }

  public manejaRespuestaMenu(resp: any): void {
    this.msgs = [];

    if (resp.cod !== 'OK') {
      this.dtoServicios.llenarMensaje(null, resp, { muestraexito: false });
      return;
    }

    this.menu = resp.menu;

    const rutasBase: Route[] = resp.rutas ?? [];

    // 🔥 Construye TODAS las rutas finales
    const rutasFinales = this.construirRutasFinales(
      rutasBase,
      this.appRutasDefecto
    );

    // 🔥 Separa rutas de tabs (outlets)
    const rutasTabs = rutasFinales.filter(r => r.outlet);

    // 🔥 Actualiza router correctamente (sin mutar directamente)
    this.actualizarRouterConTabs(rutasTabs);

    // 🔥 Navegación limpia
    if (this.isMultiTab && !this.cambiopassword) {
      this.router.navigateByUrl('/tabs', {
        skipLocationChange: this.dtoServicios.skipLocationChange
      });
    }
  }

  private construirRutasFinales(rutas: any[], rutasDefecto: any[]): any[] {
    const rutasTabs = this.generarRutasTabs(rutas);

    const rutasDefectoProcesadas = rutasDefecto.flatMap(ruta => {
      if (ruta.path === '**') return [ruta];
      return this.generarRutasTabs([ruta]);
    });

    return [
      ...rutas,
      ...rutasTabs,
      ...rutasDefectoProcesadas
    ];
  }

  private actualizarRouterConTabs(rutasTabs: any[]): void {
    const newConfig = this.router.config.map(route => {
      if (route.path === 'tabs') {
        return {
          ...route,
          children: [
            ...(route.children ?? []),
            ...rutasTabs
          ]
        };
      }
      return route;
    });

    this.router.resetConfig(newConfig);
  }

  private manejaRespuestaMenuMovil(resp: any): void {
    this.msgs = [];

    if (resp.cod !== 'OK') {
      this.dtoServicios.llenarMensaje(null, resp, { muestraexito: false });
      return;
    }

    this.menu = resp.menu;

    const rutasBase: any[] = resp.rutas ?? [];

    // 🔥 Construye TODAS las rutas finales (usa tu método existente)
    const rutasFinales = this.construirRutasFinales(
      rutasBase,
      this.appRutasDefectoMovil
    );

    if (this.maxTabs > 0) {
      const rutasTabs = rutasFinales.filter(r => r.outlet);
      this.actualizarRouterConTabs(rutasTabs);
    } else {
      this.router.resetConfig(rutasFinales);
    }

    if (!this.cambiopassword) {
      this.router.navigateByUrl('/', {
        skipLocationChange: this.dtoServicios.skipLocationChange
      });
    }
  }

  private generarRutasTabs(rutasBase: any[]): any[] {
    return rutasBase.flatMap(ruta => {
      const rutadef = this.obtenerDefinicionRuta(ruta.path!);
      if (!rutadef) return [];

      // Sin tabs → solo tab1
      if (this.maxTabs === 0) {
        return [{
          ...rutadef,
          path: ruta.path,
          outlet: 'tab1',
          canActivate: [VerificaAutorizacionService],
          canLoad: [VerificaAutorizacionLoadService],
        }];
      }

      // Genera N tabs
      return Array.from({ length: this.maxTabs }, (_, i) => ({
        ...rutadef,
        path: `${rutadef.path}-tab${i + 1}`,
        outlet: `tab${i + 1}`,
        canActivate: [VerificaAutorizacionService],
        canLoad: [VerificaAutorizacionLoadService],
      }));
    });
  }


  clone(obj: any) {
    return JSON.parse(JSON.stringify(obj), this.dtoServicios.dateParser);
  }

  /** Regenera el objeto que tiene la radicacion del usuario. */
  public fijarRadicacion(mradicacion: any) {
    //  cia^suc^ofi^usr^perfil^idioma^canal^ipaddress
    const ip = document.domain === 'localhost' ? '127.0.0.1' : document.domain;
    let c = this.crol + '^' + mradicacion.ci;
    sessionStorage.setItem('c', c);
    localStorage.setItem('mradicacion', this.dtoServicios.encriptar(JSON.stringify(mradicacion)));

    if (this.dtoServicios.config.ismovil) {
      this.dtoServicios.storage.set('c', c);
      this.dtoServicios.c = c;
    }
  }

  /** Consulta de menu al cambiar de rol de usuario*/
  public async cargarRol(item: any) {
    this.crol = item.value;
    this.nrol = item.label;
    this.nbusquedaRol = '';
    const mradicacion = JSON.parse(this.dtoServicios.desencriptar(localStorage.getItem('mradicacion')));
    if (mradicacion == null || mradicacion === undefined) {
      this.dtoServicios.encerarCredencialesLogin();
      location.reload();
    }
    this.fijarRadicacion(mradicacion);
    this.consultarMenu();
    this.mostrarRoles();
  }

  public mostrarRoles(event: any = null) {
    this.muestraRoles = !this.muestraRoles;
    if (event !== null && event !== undefined) {
      event.preventDefault();
    }
  }

  /**
   * Metodo que se encarga de cargar una pagina
   *
   * @param path Path o ruta para cargar la pantalla/transaccion
   * @param configMenuItem Si esta en nulo toma la configuracion del menu que se carga con el rol -> this.menu
   * @param queryParams Parametros de la pagina
   * @param navigateRoot Uso para mobile: Carga la pagina desde la root de la pila de pantallas
   * @returns
   */
  public cargarPagina(path: string, queryParams: any = null, configMenuItem: any = null, params?: { skipLocationChange?: boolean, navigateRoot?: boolean }) {
    this.spinner.show();

    if (this.estaVacio(params)) {
      params = { navigateRoot: false };
    }

    const menuItem = this.obtenerDefinicionMenuItem(path);
    if (menuItem !== null) {
      if (this.estaVacio(configMenuItem)) {
        configMenuItem = menuItem.menuconfig;
      } else {
        configMenuItem.tit = menuItem.menuconfig.tit;
      }
    }

    if (this.estaVacio(menuItem)) {
      this.spinner.hide();
      this.msgs = [];
      this.msgs.push({ id: uuidv4(), severity: 'error', summary: 'TRANSACCIÓN ' + path + ' NO ASOCIADA AL ROL.' });
      this.dtoServicios.alertService.mostrarMensaje(this.msgs);
      return;
    }

    if (this.estaVacio(configMenuItem)) {
      configMenuItem = {};
    }
    if (this.estaVacio(configMenuItem.esbpm)) {
      configMenuItem.esbpm = false;
    }

    let cpagina = path;
    if (cpagina.indexOf('/') == 0) {
      cpagina = cpagina.replace('/', '');
    }

    const tabitem = this.obtenerNuevoTab(cpagina, configMenuItem);
    if (this.isMultiTab && tabitem === null) {
      this.spinner.hide();
      this.msgs = [];
      this.msgs.push({ id: uuidv4(), severity: 'warn', summary: 'TABS NO DISPONIBLES' });
      this.dtoServicios.alertService.mostrarMensaje(this.msgs);
      return;
    }

    this.llenarStoragePagina(tabitem, configMenuItem, path);

    // let rutaitem: any = this.obtenerDefinicionRuta(cpagina);
    let rutaitemoutlet = null;
    let navigatepath: any = ['/', cpagina];

    if (this.isMultiTab) {
      let cpaginaoutlet = cpagina + (tabitem ? '-' + tabitem.id : '');
      rutaitemoutlet = this.obtenerDefinicionRuta(cpaginaoutlet);
      if (this.estaVacio(this.menu)) {
        this.spinner.hide();
        this.salir();
        return;
      } else if (this.estaVacio(rutaitemoutlet)) {
        this.spinner.hide();
        this.ejecutaCierraTabIndex(this.tabIndex());

        const msgs: Message[] = [];
        let mensaje = { id: uuidv4(), severity: 'error', summary: 'PAGINA NO ENCONTRADA' };
        msgs.push(mensaje);
        this.dtoServicios.mostrarMensaje(null, false, msgs, false, false);
        return;
      }

      const outlets = {};
      outlets[tabitem.id] = [cpaginaoutlet];
      navigatepath = ['/tabs', { outlets: outlets }];
    }

    let skipLocationChange = this.dtoServicios.skipLocationChange;
    if (!this.estaVacio(params.skipLocationChange)) {
      skipLocationChange = params.skipLocationChange;
    }

    setTimeout(() => {
      if (!this.dtoServicios.config.ismovil) {
        this.router.navigate(navigatepath, { skipLocationChange: skipLocationChange, queryParams: queryParams }).then(nav => {
          this.spinner.hide();

          if (this.isMultiTab) {
            if (!this.estaVacio(rutaitemoutlet)) {
              this.actualizaTituloTab(tabitem, configMenuItem.mod + '-' + configMenuItem.tran + ' ' + configMenuItem.tit, path);
            } else {
              this.ejecutaCierraTabIndex(this.tabIndex());

              const msgs: Message[] = [];
              let mensaje = { id: uuidv4(), severity: 'error', summary: 'PAGINA NO ENCONTRADA' };
              msgs.push(mensaje);
              this.dtoServicios.mostrarMensaje(null, false, msgs, false, false);
            }
          } else {
            this.actualizaTitulo(configMenuItem.mod, configMenuItem.tran, configMenuItem.tit, path);
          }
        }, err => {
          this.spinner.hide();
          console.log(err, configMenuItem.mod + '-' + configMenuItem.tran + ' ' + configMenuItem.tit);
          if (this.isMultiTab) {
            this.ejecutaCierraTabIndex(this.tabIndex());
          }

          const msgs: Message[] = [];
          let mensaje = { id: uuidv4(), severity: 'error', summary: 'PAGINA NO ENCONTRADA ' + err?.message };
          if (err.ngSyntaxError && err.ngSyntaxError === true) {
            mensaje = { id: uuidv4(), severity: 'error', summary: 'PAGINA CON ERROR DE SINTAXIS ' + err?.message };
          }
          msgs.push(mensaje);
          this.dtoServicios.mostrarMensaje(null, false, msgs, false, false);
        });
      } else {
        if (params?.navigateRoot) {
          this.spinner.hide();
          this.dtoServicios.navCtrl.navigateRoot(navigatepath, { skipLocationChange: skipLocationChange, queryParams: queryParams }).then(nav => {
          }, err => {
            this.spinner.hide();
            const msgs: Message[] = [];
            let mensaje = { id: uuidv4(), severity: 'error', summary: 'PAGINA NO ENCONTRADA ' + err?.message };
            if (err.ngSyntaxError && err.ngSyntaxError === true) {
              mensaje = { id: uuidv4(), severity: 'error', summary: 'PAGINA CON ERROR DE SINTAXIS ' + err?.message };
            }
            msgs.push(mensaje);
            this.dtoServicios.mostrarMensaje(this.tabSeleccionado, false, msgs, false, false);
          });
        } else {
          this.router.navigate(navigatepath, { skipLocationChange: skipLocationChange, queryParams: queryParams }).then(nav => {
            this.spinner.hide();
          }, err => {
            this.spinner.hide();
            const msgs: Message[] = [];
            let mensaje = { id: uuidv4(), severity: 'error', summary: 'PAGINA NO ENCONTRADA ' + err?.message };
            if (err.ngSyntaxError && err.ngSyntaxError === true) {
              mensaje = { id: uuidv4(), severity: 'error', summary: 'PAGINA CON ERROR DE SINTAXIS ' + err?.message };
            }
            msgs.push(mensaje);
            this.dtoServicios.mostrarMensaje(this.tabSeleccionado, false, msgs, false, false);
          });
        }
      }
    }, 0);
  }

  llenarStoragePagina(tabitem, configMenuItem, path) {
    const tabStorageItem: any = {};
    tabStorageItem.m = configMenuItem.mod;
    tabStorageItem.t = configMenuItem.tran;
    tabStorageItem.titulo = configMenuItem.tit;
    tabStorageItem.ins = configMenuItem.cre;
    tabStorageItem.upd = configMenuItem.edi;
    tabStorageItem.del = configMenuItem.eli;
    tabStorageItem.ac = configMenuItem.ac;
    tabStorageItem.path = path;
    tabStorageItem.permisos = configMenuItem.permisos;
    tabStorageItem.docview = configMenuItem.docview;
    tabStorageItem.docup = configMenuItem.docup;
    tabStorageItem.docdown = configMenuItem.docdown;

    sessionStorage.setItem(tabitem.id, JSON.stringify(tabStorageItem));
    this.tabSeleccionado = tabitem.id;
    this.tabIndex.set(tabitem.index);
    sessionStorage.setItem('tabindexactual', this.tabIndex().toString());
  }

  obtenerNuevoTab(path, opciones) {
    let tabid: string | null = null;
    let tabitem: any = null;
    const ltabs = this.obtenerListaFromObjeto(this.tabs);

    tabitem = ltabs.find(n => n.path === path);
    if (!this.estaVacio(tabitem)) {
      return tabitem;
    } else {
      let cindex = 0;
      if (this.isMultiTab) { // buscar menor indice disponible
        let lindex = [... new Set(ltabs.map(item => item.index))];
        lindex = lindex.sort((n1, n2) => (n1 - n2));
        for (const index of lindex) {
          if (index != cindex) {
            break;
          }
          cindex++;
        }
      }

      if (this.isMultiTab && (ltabs.length + 1) > this.maxTabs) {
        return null;
      }

      tabid = 'tab' + (cindex + 1);
      tabitem = { 'id': tabid, 'index': cindex, 'path': path, 'esbpm': opciones.esbpm };
      this.tabs[tabitem.id] = tabitem;
    }

    return tabitem;
  }

  obtenerListaTabs() {
    return Object.keys(this.tabs);
  }

  accionCierraTab(e) {
    this.ejecutaCierraTabIndex(e.index);
  }

  ejecutaCierraTabIndex(index) {
    const tabid = 'tab' + (index + 1);
    const outlets = {};
    outlets[tabid] = null;
    delete this.tabs[tabid];
    sessionStorage.removeItem(tabid);

    return this.router.navigate(['/tabs', { outlets: outlets }], { skipLocationChange: this.dtoServicios.skipLocationChange }).then(nav => {
      if (this.isMultiTab) {
        this.regresarTabAnterior();
      }
    }, err => { });
  }

  ejecutaCierraTabId(tabid) {
    const outlets = {};
    outlets[tabid] = null;
    delete this.tabs[tabid];
    sessionStorage.removeItem(tabid);

    return this.router.navigate(['/tabs', { outlets: outlets }], { skipLocationChange: this.dtoServicios.skipLocationChange }).then(nav => {
      if (this.isMultiTab) {
        this.reOrdenarTabs();
      }
    }, err => { });
  }

  cerrarTodasTabs() {
    // Obtener todas las pestañas abiertas
    const rutas: any = {};
    Object.keys(this.tabs).forEach(tabKey => {
      rutas[tabKey] = null; // Eliminar la ruta asociada
    });

    // Navegar a rutas vacías para cerrar las tabs
    this.router.navigate(['/tabs', { outlets: rutas }], { skipLocationChange: this.dtoServicios.skipLocationChange }).then(() => {
      // Borrar todas las referencias locales
      this.tabs = {};

      // Eliminar del sessionStorage
      Object.keys(sessionStorage).forEach(key => {
        if (key.startsWith('tab')) {
          sessionStorage.removeItem(key);
        }
      });

      this.tabIndex.set(null);
    });
  }

  accionCambiaTab(e) {
    sessionStorage.setItem('tabindexactual', e.index.toString());
    // this.reOrdenarTabs();
  }

  cerrarTabs() {
    const ltabs = this.obtenerListaFromObjetoNoVacios(this.tabs);
    if (ltabs.length <= 0) {
      this.tabIndex.set(0);
      return;
    }
    const tabitem = ltabs.pop();
    this.ejecutaCierraTabIndex(tabitem.index).then(nav => {
      this.cerrarTabs();
    });
  }

  reOrdenarTabs() {
    setTimeout(() => {
      const ltabs = this.obtenerListaFromObjeto(this.tabs); // Tabs ordenados por orden de creacion
      if (ltabs?.length > 1) {
        let ltabsnode = $(document).find('p-tab'); // Tabs ordenados fisicamente dom

        for (let itemtab of ltabs) {
          for (let itemnode of ltabsnode) {
            if ($(itemnode).hasClass(itemtab.id)) {
              //$(itemnode).removeClass('p-tab-active');
              itemnode.tabIndex = itemtab.index;
            }
          }
        }

        // const ultimoTab = ltabs[ltabs.length - 1]; // Último tab en la lista ordenada
        // for (let itemnode of ltabsnode) {
        //   if ($(itemnode).hasClass(ultimoTab.id)) {
        //     $(itemnode).addClass('p-tab-active');
        //     break;
        //   }
        // }
      }
    }, 100);
  }

  //Metodo que hace regresar una tab anterior en la pantalla
  regresarTabAnterior() {
    const ltabs = this.obtenerListaFromObjeto(this.tabs); // Tabs ordenados por orden de creacion

    if (ltabs?.length > 0) {
      const ultimatab = ltabs.at(-1);
      this.tabIndex.set(ultimatab.index);
      this.accionCambiaTab({ index: ultimatab.index });
    }
  }


  actualizaTitulo(cmodulo, ctransaccion, titulo, path) {
    this.titulopagina = (cmodulo ? cmodulo : '') + '-' + (ctransaccion ? ctransaccion : '') + ' ' + (titulo ? titulo : '');
    this.titulopaginanormal = titulo;

    const item = path != null ? this.obtenerDefinicionMenuItem(path) : null;
    if (item != null) {
      this.titulopagina = item.ruta + this.titulopagina;
    }
  }

  actualizaTituloTab(tabitem, titulo, path) {
    tabitem.titulo = titulo;

    let breadcrumb = titulo;
    const item = path != null ? this.obtenerDefinicionMenuItem(path) : null;
    if (item != null) {
      breadcrumb = item.ruta + titulo;
    }

    tabitem.breadcrumb = breadcrumb;

    this.reOrdenarTabs();
  }

  cargarPaginaBusqueda(path, opciones: any) {
    this.cargarPagina(path, null, opciones);
    //this.rBusqueda = [];
    //this.nbusqueda = '';
  }

  /** Carga pagina de indbox del bpm.*/
  public cargarBuzon(event: any = null, tabidtareallama, queryParams = null, tran = "20-1001") {
    if (tabidtareallama !== null) {
      this.ejecutaCierraTabId(tabidtareallama).then(nav => {
        this.ejecutaCargarBuzon(queryParams, tran);
      });
    } else {
      this.ejecutaCargarBuzon(queryParams, tran);
    }
    if (event !== null && event !== undefined) {
      event.preventDefault();
    }
  }

  ejecutaCargarBuzon(queryParams, tran) {
    const opciones = {};
    opciones['mod'] = tran.split('-')[0];
    opciones['tran'] = tran.split('-')[1];
    opciones['tit'] = 'TAREAS ASIGNADAS';
    opciones['cre'] = true;
    opciones['edi'] = true;
    opciones['eli'] = true;
    opciones['ac'] = true;
    opciones['esbpm'] = true;
    opciones['path'] = tran;

    this.cargarPagina(tran, queryParams, opciones, { skipLocationChange: true });
  }

  public obtenerColor(i: number) {
    return this.lcolores[i % this.lcolores.length];
  }

  /**
   * Busca transaccion por nombre en this.menu
   */
  public buscarTransaccion() {
    const nombreNormalizado = this.normalizarTexto(this.nbusqueda);
    this.rBusqueda = [];
    for (let i = 0; i < this.menu.length; i += 1) {
      this.findMenuNodePorNombre(this.rBusqueda, nombreNormalizado, this.menu[i], '');
    }
    this.rBusqueda = Object.keys(this.rBusqueda).map(val => this.rBusqueda[val]);
  }

  private findMenuNodePorNombre(rBusqueda, nombre, currentNode, ruta) {
    const labelNormalizado = this.normalizarTexto(currentNode.label);
    let currentChild;
    let nrol;
    if (currentNode.menuconfig !== undefined && currentNode.mm === true && labelNormalizado.includes(nombre)) {
      let item = rBusqueda[currentNode.path];
      if (item == null) {
        ruta = ruta + ' > ' + currentNode.label;
        item = { menuconfig: currentNode.menuconfig, ruta: ruta, path: currentNode.path, nrol: currentNode?.nrol };
      }
      rBusqueda[currentNode.path] = item;
    } else if (currentNode.items !== undefined) {
      ruta = ruta + ' > ' + currentNode.label;
      for (let i = 0; i < currentNode.items.length; i += 1) {
        currentChild = currentNode.items[i];
        this.findMenuNodePorNombre(rBusqueda, nombre, currentChild, ruta);
      }
    }
  }

  /**
   * Busca configuracion de pantalla por path en this.menu
   */
  public obtenerDefinicionMenuItem(path) {
    if (path.indexOf('-tab') > 0) {
      let splittab = path.split('-tab');
      path = splittab[0];
    }

    if (!this.menu) {
      return null;
    }
    let menuItems: any[] = [];
    for (let i = 0; i < this.menu.length; i += 1) {
      this.findMenuNodePorTransaccion(menuItems, path, this.menu[i], '');
      if (!this.estaVacio(menuItems)) {
        break;
      }
    }

    //Si el menuItems esta vacio se procede a realizar la busqueda en el menu de defecto
    if (menuItems.length === 0) {
      for (let i = 0; i < this.menuPorDefecto.length; i += 1) {
        this.findMenuNodePorTransaccion(menuItems, path, this.menuPorDefecto[i], '');
        if (!this.estaVacio(menuItems)) {
          break;
        }
      }
    }

    menuItems = Object.keys(menuItems).map(val => menuItems[val]);
    if (Object.keys(menuItems).length <= 0) {
      return null;
    }
    return menuItems[0];
  }

  private findMenuNodePorTransaccion(rBusqueda, path, currentNode, ruta) {
    let currentChild;

    let currentpath = currentNode.path;
    if (currentpath && currentpath.indexOf('/') == 0) {
      currentpath = currentpath.replace('/', '');
    }

    if (path.indexOf('/') == 0) {
      path = path.replace('/', '');
    }

    if (!this.estaVacio(currentNode.menuconfig) && currentpath === path) {
      let item = rBusqueda[currentNode.path];
      if (item == null) {
        // ruta = ruta + ' > ' + currentNode.label;
        ruta = ruta + ' >> ';
        item = { menuconfig: currentNode.menuconfig, ruta: ruta, path: currentNode.path };
      }
      rBusqueda[currentNode.path] = item;
    } else if (currentNode.items !== undefined) {
      ruta = ruta + ' > ' + currentNode.label;
      for (let i = 0; i < currentNode.items.length; i += 1) {
        currentChild = currentNode.items[i];
        this.findMenuNodePorTransaccion(rBusqueda, path, currentChild, ruta);
      }
    }
  }

  /**
   * Obtiene definicion de ruta desde this.router.config
   * @param path
   * @returns
   */
  public obtenerDefinicionRuta(path) {
    if (!this.router.config) {
      return null;
    }
    let rutaitemfind = null;
    for (const rutaitem of this.router.config) {
      rutaitemfind = this.findRutaNode(path, rutaitem);
      if (!this.estaVacio(rutaitemfind)) {
        break;
      }
    }
    return rutaitemfind;
  }

  private findRutaNode(path, rutaitem): any {
    if (rutaitem.hasOwnProperty('children')) {
      for (const item of rutaitem.children) {
        let resultrutaitem = this.findRutaNode(path, item);
        if (!this.estaVacio(resultrutaitem)) {
          return resultrutaitem;
        }
      }
    } else if (rutaitem.hasOwnProperty('path') && path === rutaitem.path) {
      return rutaitem;
    }
  }

  obtenerListaFromObjeto(obj) {
    return Object.keys(obj).map(key => {
      return obj[key];
    });
  }

  obtenerListaFromObjetoNoVacios(obj) {
    return Object.keys(obj).filter(key => obj[key] !== null).map(key => {
      return obj[key];
    });
  }

  mensajeAlerta(message, titulo = 'Mensaje') {
    this.confirmationService.confirm({
      message: message,
      header: titulo,
      acceptLabel: 'Sí',
      rejectLabel: 'No',
      acceptIcon: 'pi pi-check',
      rejectIcon: 'pi pi-times',
      accept: () => {
      }
    });
  }

  /**Transforma una fecha entero en formato yyyyyMMdd a una fecha en formato dd-MM-yyyy */
  public integerToFormatoFecha(valor: number): any {
    if (this.estaVacio(valor)) {
      return null;
    }
    // ejemplo yyyyMMdd 20170131    31 de enero del 2017
    const anio = valor.toString().substring(0, 4);
    const mes = valor.toString().substring(4, 6);
    const dia = valor.toString().substring(6, 8);
    const fecha = dia + '-' + mes + '-' + anio;
    return fecha;
  }

  /**Verifica que una variable con tipo de dato basico este vacio, si es un objeto verifica
   * que los atributos esten vacios
   */
  public estaVacio(obj: any, valattr = false): boolean {
    if (obj instanceof Function) {
      return false;
    }
    if (obj === undefined || obj === null || obj === '' || (typeof obj === 'object' && !(obj instanceof Date) && Object.keys(obj).length === 0) || obj.length <= 0) {
      return true;
    }
    let estavacio = true;
    if (valattr) {
      const l = this.obtenerListaFromObjeto(obj);
      for (let i = 0; i < l.length; i++) {
        const item = l[i];
        if (!this.estaVacio(item)) {
          estavacio = false;
          break;
        }
      }
    } else {
      estavacio = false;
    }
    return estavacio;
  }

  llenarPosicionFirma(parametros, f, paginaActual) {
    $(".pdfViewer").click((e) => {
      let posX = $(e.target).offset().left,
        posY = $(e.target).offset().top;
      let posFirmaX = (e.pageX - posX);
      let posFirmaY = (e.pageY - posY);

      let estiloPdf = window.getComputedStyle($(".pdfViewer")[0]);
      let factorFirma = estiloPdf.getPropertyValue('--scale-factor');

      parametros.posFirmaX = posFirmaX;
      parametros.posFirmaY = posFirmaY;
      parametros.factorFirma = factorFirma;
      parametros.paginaFirma = paginaActual;

      $(".pdfViewer").prop("onclick", null).off("click");
      f();
    });
  }

  /** Metodo para filtrar los roles */
  filtrarRoles() {
    const filtro = this.normalizarTexto(this.nbusquedaRol);

    this.filtroRoles = this.lrolesusuario.filter(rol =>
      this.normalizarTexto(rol.label).includes(filtro)
    );
  }

  normalizarTexto(valor: string): string {
    return (valor || '')
      .replace(/\s+/g, ' ') // colapsa espacios múltiples
      .trim()
      .toLowerCase();
  }
}
