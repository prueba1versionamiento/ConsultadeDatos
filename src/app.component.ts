import { AfterViewInit, Component, HostListener, OnInit } from '@angular/core';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
import { PrimeNG } from 'primeng/config';
import { SwUpdate } from '@angular/service-worker';
import { TranslateService } from '@ngx-translate/core';
import { ConfigService } from '@cima/util/servicios/urlsdinamicas/config.service';
import { CompresionPdfService } from '@cima/util/servicios/compresionpdfsocket/compresionpdf.service';
import { environment } from './environments/environment';
import * as CryptoJS from 'crypto-js'
import { filter } from 'rxjs';
import { CommonModule } from '@angular/common';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { VerificaAutorizacionService } from '@cima/libreria/servicios/cima-lib-verificaAutorizacion.service';
import { ConfirmDialog } from 'primeng/confirmdialog';
import { NgxSpinnerModule } from "ngx-spinner";
import { ThemeService } from '@cima/util/servicios/thema/tema.service';
import { updatePreset } from '@primeng/themes';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { DesktopAgentDialogComponent } from '@cima/util/servicios/permisoslocales/local-network-access.component';

declare var $: any;


@Component({
    selector: 'app-zima',
    standalone: true,
    imports: [RouterModule, CommonModule, NgxSpinnerModule, ConfirmDialog, DesktopAgentDialogComponent],
    template: `
        <app-desktop-agent-dialog />
        <p-confirmdialog>
            <ng-template #message let-message>
                <div class="flex flex-col items-center w-full gap-4 border-b border-surface-200 dark:border-surface-700">
                    <i [ngClass]="message.icon" class="!text-6xl text-primary-500"></i>
                    <p [innerHTML]="sanitizeHtml(message.message)"></p>
                </div>
            </ng-template>
        </p-confirmdialog>
        <router-outlet></router-outlet>
        <ngx-spinner size="medium" color="#fff" type="ball-scale-multiple" [fullScreen]="true">
            <p style="color: white"> Cargando... </p>
        </ngx-spinner>
    `
})
export class AppComponent implements OnInit, AfterViewInit {

    private ultimoElPantalla = false;

    private ultimoElDialog = false;

    constructor(
        private primeng: PrimeNG,
        public appService: AppService,
        private router: Router,
        private swUpdate: SwUpdate,
        private translateService: TranslateService,
        private readonly configService: ConfigService,
        private readonly compresionPdfService: CompresionPdfService,
        private readonly temaServicio: ThemeService,
        private readonly sanitizer: DomSanitizer,
    ) {
        appService.dtoServicios.config = { isbackendjava: environment.isbackendjava, isjwt: environment.isjwt, ccanal: environment.ccanal, encriptar: environment.encriptar, baseUrl: environment.ZIMA_CORE_API, ismovil: environment.ismovil };
        appService.dtoServicios.inicializarUrls();
        appService.dtoServicios.k = CryptoJS.enc.Base64.parse(environment.encript_k);
        appService.dtoServicios.v = CryptoJS.enc.Base64.parse(environment.encript_v);
        appService.dtoServicios.skipLocationChange = environment.skipLocationChange;
        appService.isMultiTab = environment.isMultiTab;
        appService.maxTabs = environment.maxTabs;

        // this.topbarTheme('');
        // this.menuTheme('');
        // this.cargarTemaJson();
        this.cargaUrlDinamicasSistema();
    }

    ngOnInit() {
        this.translateService.setDefaultLang('en');
        this.router.events
            .pipe(filter((rs): rs is NavigationEnd => rs instanceof NavigationEnd))
            .subscribe(event => {
                if (
                    event.id === 1 &&
                    event.url === event.urlAfterRedirects
                ) {
                    this.router.navigateByUrl('/RefreshComponent', { skipLocationChange: true }).then(() => {
                        if (this.appService.login) {
                            window.location.replace('#');
                        } else {
                            //Aqui agregarmos la logica de el keykloak
                            if (environment.habilitaLoginAnterior) {
                                this.router.navigate(['/login']);
                            } else {
                                this.router.navigate(['/loginV2']);
                            }
                        }

                    });
                } else {
                    //Aqui agregarmos la logica de el keykloak
                    if (this.appService.dtoServicios.mradicacion === undefined) {
                        if (environment.habilitaLoginAnterior) {
                            this.router.navigate(['/login']);
                        } else {
                            this.router.navigate(['/loginV2']);
                        }
                    }
                }
            });
        this.ActualizarServiceWorker();
        this.primeng.ripple.set(true);

        // zima
        //document.documentElement.style.fontSize = '12px';
        //REEMPLAZAR POR LOS COMPONENTES CUANDO ESTOS SE HAGAN COMPONENTES
        this.appService.appRutasDefecto = [
            { path: '2-10', canActivate: [VerificaAutorizacionService], data: { validaRol: false } },
            { path: '20-1001', canActivate: [VerificaAutorizacionService], data: { validaRol: false } },
            { path: '14-1020', canActivate: [VerificaAutorizacionService], data: { validaRol: false } },
            { path: '', canActivate: [VerificaAutorizacionService], data: { validaRol: false } },
            { path: 'recargar', canActivate: [VerificaAutorizacionService], data: { validaRol: false } },
            { path: 'reload', data: { validaRol: false } },
        ]

        //Se agregan el menu por defecto para el funcionamiento de las opciones de la barra lateral
        this.appService.menuPorDefecto = [
            {
                "mm": true,
                "path": "/2-10",
                "icon": "play_arrow",
                "label": "Cambiar contraseña",
                "menuconfig": {
                    "docdown": "false",
                    "ac": "true",
                    "mod": "2",
                    "eli": "true",
                    "docup": "false",
                    "cre": "true",
                    "edi": "true",
                    "permisos": "{}",
                    "tran": "10",
                    "tit": "Cambiar contraseña",
                    "docview": "false"
                }
            }
        ]

        // this.appService.login = false;
        this.appService.validarotp = localStorage.getItem('validarotp') === 'true';

        if ((!this.appService.dtoServicios.config.isjwt && sessionStorage.getItem('c') !== undefined && sessionStorage.getItem('c') !== null) || (localStorage.getItem('jwt') !== 'undefined' && localStorage.getItem('jwt') !== null && localStorage.getItem('jwt') !== '')) {
            this.appService.login = true;
        }

        // CONSULTA IP LOCAL
        this.appService.dtoServicios.consultarIpLocal();
        if (this.appService.dtoServicios.isconsultoip) {
            return;
        }
        this.ejecutaInicio();
    }

    ngAfterViewInit() {
        this.iniciaWebsockets();
        this.translateService.use('es');
        this.translateService.get('primeng')
            .subscribe(res => this.primeng.setTranslation(res));
    }

    // Funciones propias
    async ejecutaInicio() {
        if ((!this.appService.dtoServicios.config.isjwt && sessionStorage.getItem('c') !== undefined && sessionStorage.getItem('c') !== null) || (localStorage.getItem('jwt') !== 'undefined' && localStorage.getItem('jwt') !== null && localStorage.getItem('jwt') !== '')) {
            this.appService.login = true;
            let mradicacion = null;
            try {
                mradicacion = JSON.parse(this.appService.dtoServicios.desencriptar(localStorage.getItem('mradicacion')))
            } catch (error) { }

            if (mradicacion == null || mradicacion === undefined) {
                await this.appService.salir();
                return;
            }

            if (mradicacion.pss === '0') {
                await this.inicializarAmbiente(mradicacion);

            } else {
                await this.appService.salir();
                return;
            }

            // this.logincomponent.validaCambioPassword(mradicacion);
            this.appService.dtoServicios.iniciarAlertTimer();
        }
    }

    /**Fija datos de respuesta cuando el login es exitoso. */
    private async inicializarAmbiente(mradicacion: any) {
        //  cia^suc^ofi^usr^perfil^idioma^canal^ipaddress

        const ip = document.domain === 'localhost' ? '127.0.0.1' : document.domain;
        //  Lista de roles del usuario.
        this.appService.llenarRolesUsuario(mradicacion.roles);

        let crol = '-1';
        if (mradicacion.roles.length > 0) {
            crol = mradicacion.roles[0].id;
        }
        let c = crol + '^' + mradicacion.ci;
        sessionStorage.setItem('c', c);
        localStorage.setItem('mradicacion', this.appService.dtoServicios.encriptar(JSON.stringify(mradicacion)));
        // delete mradicacion.roles;

        // ejecuta consulta del menu del primer rol
        this.appService.consultarMenu();
        // Fija datos de radicacion del usuario en el singleton de servicios.
        this.appService.dtoServicios.actualizarRadicacion(mradicacion);
    }

    @HostListener('window:keydown', ['$event'])
    @HostListener('window:keyup', ['$event'])
    eventoTeclaPressDown(e: KeyboardEvent) {
        let k = e.which || e.keyCode;

        const ctrlOrCmd = e.ctrlKey || e.metaKey; // Para cubrir Windows (Ctrl) y macOS (Cmd)

        // CTRL/CMD + F => abrir búsqueda
        if (ctrlOrCmd && k === 70) {
            this.appService.muestraBusqueda = true;
        }

        // ALT + Flechas o F4 (115)
        if (e.altKey && (k === 37 || k === 39 || k === 115)) {
            e.preventDefault();
            return false;
        }

        // permitir AltGr (Ctrl + Alt en teclados de PC)
        if (e.ctrlKey && e.altKey) {
            return true;
        }

        // Permitir combinaciones comunes: Ctrl/Cmd + C, V, X, P, A, Y, Z
        if (ctrlOrCmd && [65, 67, 80, 86, 88, 89, 90].includes(k)) {
            return true;
        }

        // Bloquear otras combinaciones Ctrl/Cmd
        if (ctrlOrCmd) {
            e.stopPropagation();
            e.preventDefault();
            return false;
        }

        // Bloquear teclas F2–F12
        if (k >= 112 && k <= 123) {
            e.stopPropagation();
            e.preventDefault();
            return false;
        }

        // Al presionar tab
        if (k === 9) {
            return this.manejatab();
        }

        return true;
    }

    manejatab() {
        const actElement = document.activeElement;
        const finalSelector = ':input:enabled:visible:not([readonly]):not([type=hidden]), button:enabled:visible, select, .ui-cell-editor-input > *';

        // Dialogo
        const uitabactual = '#ui-tabpanel-' + this.appService.tabIndex();
        const elementsDialog = $(document).find(uitabactual + ' .ui-dialog').find(finalSelector);
        const dialogLastElem = elementsDialog.last();
        const dialogElemNameAct = actElement.getAttribute('ng-reflect-name') || actElement.getAttribute('name');
        let dialogElemName = null;
        if (dialogLastElem.length > 0) {
            dialogElemName = dialogLastElem[0].getAttribute('ng-reflect-name') || dialogLastElem[0].getAttribute('name');
        }
        if (this.ultimoElDialog) {
            const element = elementsDialog.first();
            element.select();
            element.focus();
            this.ultimoElDialog = false;
            return false;
        } else {
            if (dialogLastElem.length > 0 &&
                (
                    (dialogLastElem[0].id === actElement.id && dialogLastElem[0].id !== '' && actElement.id !== '') ||
                    (dialogElemName !== null && dialogElemName !== '' && dialogElemNameAct !== '' && dialogElemName === dialogElemNameAct)
                )
            ) {
                this.ultimoElDialog = true;
            }
        }

        // Pantalla
        if (dialogLastElem.length <= 0) {
            const uitabactualp = '#ui-tabpanel-' + this.appService.tabIndex();
            const elementsPantalla = $(document).find(uitabactualp).find(finalSelector);
            const pantLastElem = elementsPantalla.last();
            const pantElemNameAct = actElement.getAttribute('ng-reflect-name') || actElement.getAttribute('name');
            let pantElemName = null;
            if (pantLastElem.length > 0) {
                pantElemName = pantLastElem[0].getAttribute('ng-reflect-name') || pantLastElem[0].getAttribute('name');
            }
            if (this.ultimoElPantalla) {
                const element = elementsPantalla.first();
                element.select();
                element.focus();
                this.ultimoElPantalla = false;
                return false;
            } else {
                if (pantLastElem.length > 0 &&
                    (
                        (pantLastElem[0].id === actElement.id && pantLastElem[0].id !== '' && actElement.id !== '') ||
                        (pantElemName !== null && pantElemName !== '' && pantElemNameAct !== '' && pantElemName === pantElemNameAct) ||
                        (actElement === pantLastElem[0])
                    )
                ) {
                    this.ultimoElPantalla = true;
                }
            }
        }

        return true;
    }

    private ActualizarServiceWorker() {
        if (this.swUpdate.isEnabled) {
            // console.log("HABILITADO");
            this.swUpdate.versionUpdates.subscribe((evt) => {
                // console.log(evt);
                switch (evt.type) {
                    case 'VERSION_READY':
                        this.swUpdate.activateUpdate().then(() => {
                            if (confirm("Nueva versión disponible. ¿Cargar nueva versión?")) {
                                window.location.reload();
                            }
                        });
                        break;
                }
            })
        }
    }


    /**
    * Metodo que carga las url dinamicas del sistema
    * */
    async cargaUrlDinamicasSistema() {
        await this.configService.loadConfig();
    }

    /**
    * Metodo para inicializar la conexion a los websocket de la compresion de pdfs
    * */
    iniciaWebsockets() {
        this.compresionPdfService.conectarServidorPdf();
    }

    async cargarTemaJson() {
        await this.temaServicio.loadTheme();
        const myPresentDynamic = this.temaServicio.presetjson;
        if (!this.appService.estaVacio(myPresentDynamic)) {
            updatePreset(myPresentDynamic);
        }
    }

    sanitizeHtml(html: string): SafeHtml {
        return this.sanitizer.bypassSecurityTrustHtml(html);
    }
}
