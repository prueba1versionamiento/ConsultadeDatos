import { AfterViewInit, Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { CompresionPdfService } from '@cima/util/servicios/compresionpdfsocket/compresionpdf.service';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { CimaUtil } from '@cima/libreria/util/componentes/cima-util.component';
import { Message } from '@cima/libreria/Message';
import { v4 as uuidv4 } from 'uuid';
import { filter, Subject, takeUntil } from 'rxjs';
import { environment } from 'src/environments/environment';
import { AlertComponent } from '@cima/util/componentes/alert/alert.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { AutoFocusModule } from 'primeng/autofocus';


@Component({
    selector: 'app-login-v2',
    templateUrl: './app.loginv2.component.html',
    styleUrls: ['./app.loginv2.scss'],
    standalone: true,
    imports: [AlertComponent, SharedModule, AutoFocusModule],
})
export class AppLoginV2Component implements OnInit, AfterViewInit, OnDestroy {
    /** Control de ejecucion del login, previene que se ejecute varias veces el boton del login. */
    private enejecucion = false;
    /** Objeto que contine mensajes aplicativos. */
    msgs: Message[] = [];
    public inputType = "password";
    public saveUsername: boolean;
    public isActive: boolean = true;
    public backgroundImageUrl: string = '';
    contraseniaAux = '';
    contraseniaReal: string = ''; // Para almacenar la pass real

    //Variable para controlar si se muestra el OTP
    showOtp: boolean = false;
    otpValue: string = '';
    mradicacion: any;
    minutoOtp: number = 0;
    segundoOtp: number = 0;
    validarOtp: boolean = false;

    mostrarErrorDialog: boolean = false;
    mensajeError: string = '';
    tiempoRestante: number = 0;
    //Variables que presenta el temporizador
    temporizador: string = '';

    private unsubscribe$ = new Subject<void>();
    private infoSeguridad: any;

    // Agrega esta propiedad al componente para el password
    showPassword: boolean = false;

    constructor(
        public appService: AppService,
        private router: Router,
        private compresionPdfService: CompresionPdfService
    ) { }

    ngOnInit() {
        this.appService.modelo.p = '';
        this.backgroundImageUrl = `/assets/images/pages/ZIMA_FONDO_50.jpg`;
    }

    ngAfterViewInit(): void {
        this.suscripcionAlsocketSeguridad();

        setTimeout(() => {
            this.solicitarInfoSistema();
        }, 500);

    }

    /** Invoca al core para realizar login de la aplicacion. */
    ejecutalogin() {
        this.msgs = [];
        if (this.enejecucion) {
            return;
        }
        if (this.appService.modelo.u === undefined || this.appService.modelo.u === null) {
            this.msgs.push({ id: uuidv4(), severity: 'error', summary: 'USUARIO REQUERIDO' });
            this.appService.dtoServicios.mostrarMensaje(null, false, this.msgs);
            return;
        }
        if (this.appService.modelo.p === undefined || this.appService.modelo.p === null) {
            this.msgs.push({ id: uuidv4(), severity: 'error', summary: 'CLAVE REQUERIDA' });
            this.appService.dtoServicios.mostrarMensaje(null, false, this.msgs);
            return;
        }
        this.enejecucion = true;
        this.appService.login = false;
        this.appService.menu = [];
        const hasheado = CimaUtil.hashSHA256(this.appService.modelo.p);

        /** Codigo de compania 1  */
        this.appService.modelo.cc = 1;
        this.appService.dtoServicios.ejecutarLogin(this.appService.modelo.cc, this.appService.modelo.u, hasheado, '1', { infosegu: this.infoSeguridad })
            .subscribe({
                next: resp => {
                    if (resp.cod === 'OK') {
                        localStorage.setItem('pss', resp.mradicacion.pss);
                    } else {
                        localStorage.setItem('pss', '0');
                    }
                    this.manejaRespuestaLogin(resp);
                    this.enejecucion = false;
                },
                error: error => {
                    this.enejecucion = false;
                    this.appService.dtoServicios.manejoError(null, error);
                }
            });
    }

    /** Manejo respuesta de ejecucion de login. */
    private manejaRespuestaLogin(resp: any) {
        this.msgs = [];
        if (resp.cod === 'OK') {
            this.appService.modelo = {};
            if (resp.validarotp !== null && resp.validarotp !== undefined) {
                this.appService.validarotp = resp.validarotp;
                localStorage.setItem('validarotp', resp.validarotp + '');
            } else {
                this.appService.validarotp = false;
                localStorage.setItem('validarotp', 'false');
            }
            localStorage.setItem('logueo', 'false');
            this.inicializarAmbiente(resp); // manejo de respuesta
        }
        if (resp.cod !== 'OK') {
            this.appService.dtoServicios.msgs = [];
            this.appService.dtoServicios.llenarMensaje(null, resp, { muestraexito: false });
            //this.gestionMensajesErrorDialog(resp?.msgusu);
        }
    }

    /** Fija datos de respuesta cuando el login es exitoso. */
    private inicializarAmbiente(resp: any) {
        //Estas variables se pasan cuando el usuario confirma el otp

        this.minutoOtp = resp.minutoOtp;
        this.segundoOtp = resp.segundoOtp;
        this.validarOtp = resp.otp;
        const mradicacion = resp.mradicacion;
        if (resp.tiemposession != null && resp.tiemposession !== undefined) {
            mradicacion.ts = resp.tiemposession;
        }
        //  Lista de roles del usuario.
        this.appService.llenarRolesUsuario(mradicacion.roles);
        this.mradicacion = mradicacion;

        if (this.appService.crol === undefined || this.appService.lrolesusuario.length === 0) {
            this.msgs.push({ id: uuidv4(), severity: 'error', summary: 'USUARIO NO TIENE DEFINIDO ROLES DE TRABAJO ' });
            this.appService.dtoServicios.mostrarMensaje(null, false, this.msgs);
            return;
        }

        // Verifica el cambio de password
        this.validaCambioPassword(this.mradicacion);
        // ejecuta consulta del menu del primer rol

        // this.appService.consultarMenu();
    }

    validaCambioPassword(mradicacion: any) {
        const cambio = mradicacion.pss;
        //const cambio = '1';
        if (cambio !== null && cambio === '1') {
            // localStorage.setItem('pss', '1');
            this.fijarRadicacion(mradicacion);
            this.appService.cambiopassword = true;
            this.router.navigate(['change-password']);
        } else {

            ///Se valida si el sistema dice que tiene que validar el otp
            if (this.validarOtp) {
                //Se activar la validacion del doble factor de autenticacion
                this.showOtp = true;
                //Se indica mensaje en base a la rspuesta del tiempo del otp
                this.msgs.push({ id: uuidv4(), severity: 'success', summary: 'Tiempo de vigencia del OTP: ' + this.minutoOtp + ' minutos y ' + this.segundoOtp + ' segundos.' });
                this.appService.dtoServicios.mostrarMensaje(null, false, this.msgs);
                this.temporaizadorOtp();
            } else {
                this.fijarRadicacion(mradicacion);
                this.appService.validarotp = false;
                this.validaProcesoFinalLogin();
            }
        }
    }

    // Alternar la visibilidad del password
    togglePasswordVisibility() {
        this.showPassword = !this.showPassword;
        // Si estamos mostrando la contraseña, quitamos los caracteres de ofuscación
        if (this.showPassword) {
            this.contraseniaAux = this.contraseniaReal;
        } else {
            this.contraseniaAux = this.contraseniaReal.replace(/./g, "•");
        }
    }


    refactpassword() {
        if (!this.showPassword) {
            // Si está oculta, mantener la lógica original de ofuscación
            let length: number = this.contraseniaAux.length;
            this.contraseniaReal = this.contraseniaReal + this.contraseniaAux;

            if (length == 0) {
                this.contraseniaReal = '';
                this.appService.modelo.p = '';
            } else {
                this.contraseniaAux = this.contraseniaAux.replace(/./g, "•");
                this.contraseniaReal = this.contraseniaReal.replaceAll("•", "");
                this.appService.modelo.p = this.contraseniaReal;
            }
        } else {
            // Si está visible, actualizar directamente
            this.contraseniaReal = this.contraseniaAux;
            this.appService.modelo.p = this.contraseniaReal;
        }
    }

    // Método mejorado para manejar el input cuando está visible
    onPasswordInput(event: any) {
        if (this.showPassword) {
            this.contraseniaReal = event.target.value;
            this.appService.modelo.p = this.contraseniaReal;
        } else {
            this.refactpassword();
        }
    }

    /**
   * Verifica que los valores de entrada solo números, es decir se encarga de filtrar cualquier carácter que no sea un número del 0 al 9
   */
    validarNumero(event: Event): void {
        const input = event.target as HTMLInputElement;
        //elimina cualquier carácter que no sea un dígito numérico
        input.value = input.value.replace(/[^0-9]/g, '');
    }

    ejecutarValidarOtp() {

        this.msgs = [];
        if (this.enejecucion) {
            this.msgs.push({ id: uuidv4(), severity: 'warn', summary: 'PROCESO EN EJECUCION' });
            this.appService.dtoServicios.mostrarMensaje(null, false, this.msgs);
            return;
        }

        if (this.otpValue === undefined || this.otpValue === null || this.otpValue === '') {
            this.msgs.push({ id: uuidv4(), severity: 'error', summary: 'CLAVE TEMPORAL REQUERIDA' });
            this.appService.dtoServicios.mostrarMensaje(null, false, this.msgs);
            return;
        }

        this.enejecucion = true;

        const metadataMantenimiento = new Object();
        //Se agregaesta seccion para que ponge los roles por defecto
        metadataMantenimiento['login'] = false;

        metadataMantenimiento['cmodulo'] = 2;
        metadataMantenimiento['ctransaccion'] = 2005;
        metadataMantenimiento['otp'] = CimaUtil.hashSHA256(this.otpValue);

        this.appService.dtoServicios.ejecutarRestMantenimiento(metadataMantenimiento, { tabindex: 0, baseurl: environment.ZIMA_CORE_API })
            .subscribe({
                next: resp => {
                    this.appService.dtoServicios.llenarMensaje(null, resp, { muestraexito: true });
                    this.manejaRespuestaOtp(resp);
                    this.enejecucion = false;
                },
                error: error => {
                    this.enejecucion = false;
                    this.appService.dtoServicios.manejoError(null, error);
                }
            });
    }

    private manejaRespuestaOtp(resp: any) {
        if (resp.cod === 'OK') {
            this.appService.modelo = {};

            const mradicacion = this.mradicacion;
            if (resp.tiemposession != null && resp.tiemposession !== undefined) {
                mradicacion.ts = resp.tiemposession;
            }

            this.fijarRadicacion(mradicacion);
            this.appService.validarotp = true;
            this.validaProcesoFinalLogin();
        }
    }

    validaProcesoFinalLogin() {
        this.appService.consultarMenu();

        if (!this.appService.validarotp && !this.appService.cambiopassword) {
            this.msgs.push({ id: uuidv4(), severity: 'success', summary: 'INGRESO EXITOSO, BIENVENIDO: ' + this.appService.dtoServicios.mradicacion.cusuario });
            this.appService.dtoServicios.mostrarMensaje(null, false, this.msgs);
        } else {
            this.msgs.push({ id: uuidv4(), severity: 'success', summary: 'LOGIN EXITOSO, VALIDACIÓN DOBLE FACTOR DE AUTENTICACIÓN (2FA)' });
            this.appService.validarotp = false;
            this.appService.dtoServicios.mostrarMensaje(null, false, this.msgs);
        }

        if (this.appService.isMultiTab) {
            this.router.navigate(['postlogintabs'], { skipLocationChange: this.appService.dtoServicios.skipLocationChange });
        } else {
            this.router.navigate(['postlogin'], { skipLocationChange: this.appService.dtoServicios.skipLocationChange });
        }
    }

    gestionMensajesErrorDialog(resp: any) {
        let mensaje = resp;
        if (!this.appService.estaVacio(resp?.message)) {
            mensaje = resp?.message;
        }
        if (resp === 'Unknown Error' || resp === 'Gateway Timeout' || resp.name !== undefined && resp.name !== null && resp.name === 'HttpErrorResponse') {
            mensaje = 'ERROR DE CONEXIÓN CON EL SERVIDOR';
        }
        this.mostrarErrorDialog = true;
        this.mensajeError = mensaje;
    }

    temporaizadorOtp() {
        this.tiempoRestante = this.calcularTiempoRestante(this.minutoOtp, this.segundoOtp);
        const intervalo = setInterval(() => {
            if (this.tiempoRestante > 0) {
                this.tiempoRestante -= 1000; // Resta un segundo en milisegundos
                this.temporizador = this.SegundosToMMSS(this.tiempoRestante / 1000);
            } else {
                // El tiempo ha llegado a cero, detener el intervalo
                this.mensajeError = '';
                this.gestionMensajesErrorDialog('El tiempo de vigencia de la clave temporal ha expirado');
                clearInterval(intervalo);
            }
        }, 1000); // Actualiza cada segundo

    }

    calcularTiempoRestante(minutos: number, segundos: number): number {
        return (minutos * 60 + segundos) * 1000; // Convierte a milisegundos
    }

    SegundosToMMSS(dato: number): string {
        var m = Math.floor((dato % 3600) / 60);
        var s = dato % 60;
        if (m <= -1) {
            return '00:00'
        }
        let min = (m >= 10) ? m : '0' + m;
        let seg = (s >= 10) ? s : '0' + s;

        return min + ':' + seg
    }

    /**
     * Metodo que cierra la sesion del usuario.
     *
     */
    cerrar() {
        this.appService.dtoServicios.encerarCredencialesLogin();
        location.reload();
    }

    /**
     * Metodo que fija la radicacion del usuario en el LocalStorage y en el singleton de servicios.
     * @param mradicacion objeto que contiene la radicacion del usuario
     */
    fijarRadicacion(mradicacion: any) {
        // crea y fija radicacion del usuario en LocalStorage
        this.appService.fijarRadicacion(mradicacion);

        // Fija datos de radicacion del usuario en el singleton de servicios.
        this.appService.dtoServicios.actualizarRadicacion(mradicacion);
    }

    solicitarInfoSistema() {

        const estaConectado = this.compresionPdfService.validarConexion();

        if (!estaConectado) {
            return;
        }

        // Enviar el chunk usando WebSocket
        this.compresionPdfService.enviar(
            JSON.stringify({
                type: 'systemInfo'
            })
        );
    }

    /**
     * Método para suscribirse al socket de seguridad
     * @returns void
     * */
    private suscripcionAlsocketSeguridad(): void {
        console.log("Suscribiendo...");
        this.compresionPdfService.verificarFlujoSocket()
            .pipe(takeUntil(this.unsubscribe$))
            .pipe(
                filter((message: any) => {
                    if (!message) {
                        return false;
                    }
                    // Filtra solo si el 'task' coincide y existe
                    return !message.cod;
                })
            )
            .subscribe((info: any) => {
                this.infoSeguridad = info;
            });
    }


    // Método para desuscribirse
    private unsubscribeFromStatus(): void {
        // Emite para completar las suscripciones al destruir el componente
        this.unsubscribe$.next();
        this.unsubscribe$.complete();
    }

    // Método de limpieza al destruir el componente
    ngOnDestroy(): void {
        this.unsubscribeFromStatus();
    }
}
