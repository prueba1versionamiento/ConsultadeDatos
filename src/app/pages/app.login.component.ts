import { HttpClient } from '@angular/common/http';
import { Component, ElementRef, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { CimaUtil } from '@cima/libreria/util/componentes/cima-util.component';
import { NgxSpinnerService } from "ngx-spinner";
import { Message } from '@cima/libreria/Message';
import { v4 as uuidv4 } from 'uuid';
import { AlertComponent } from '@cima/util/componentes/alert/alert.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-login',
    templateUrl: './app.login.component.html',
    standalone: true,
    imports: [AlertComponent, SharedModule]
})
export class AppLoginComponent {
    /** Control de ejecucion del login, previene que se ejecute varias veces el boton del login. */
    private enejecucion = false;
    /** Objeto que contine mensajes aplicativos. */
    msgs: Message[] = [];
    public inputType = "password";
    public saveUsername: boolean;
    public isActive: boolean = true;
    contraseniaAux = '';
    @ViewChild('password') password: ElementRef;
    constructor(public appService: AppService, private http: HttpClient, private router: Router, private spinner: NgxSpinnerService) {
    }

    ngOnInit() {
        this.appService.modelo.p = '';
    }

    /** Invoca al core para realizar login de la aplicacion. */
    ejecutalogin() {
        this.msgs = [];
        if (this.enejecucion) {
            return;
        }
        if (this.appService.modelo.u === undefined || this.appService.modelo.u === null) {
            this.msgs.push({
                id: uuidv4(), severity: 'error', summary: 'USUARIO REQUERIDO'
            });
            this.appService.dtoServicios.mostrarMensaje(null, false, this.msgs);
            return;
        }
        if (this.appService.modelo.p === undefined || this.appService.modelo.p === null) {
            this.msgs.push({
                id: uuidv4(), severity: 'error', summary: 'CLAVE REQUERIDA'
            });
            this.appService.dtoServicios.mostrarMensaje(null, false, this.msgs);
            return;
        }
        this.enejecucion = true;
        this.appService.login = false;
        this.appService.menu = [];
        const hasheado = CimaUtil.hashSHA256(this.appService.modelo.p);

        /** Codigo de compania 1  */
        this.appService.modelo.cc = 1;
        this.appService.dtoServicios.ejecutarLogin(this.appService.modelo.cc, this.appService.modelo.u, hasheado, '1').subscribe(
            resp => {
                if (resp.cod === 'OK') {
                    localStorage.setItem('pss', resp.mradicacion.pss);
                } else {
                    localStorage.setItem('pss', '0');
                }
                this.manejaRespuestaLogin(resp);
                this.enejecucion = false;
            },
            error => {
                this.enejecucion = false;
                this.appService.dtoServicios.manejoError(null, error);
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
            this.inicializarAmbiente(resp); // manejo de respuesta
        }
        if (resp.cod !== 'OK') {
            this.appService.dtoServicios.msgs = [];
            this.appService.dtoServicios.llenarMensaje(null, resp, { muestraexito: false });
        }
    }

    /** Fija datos de respuesta cuando el login es exitoso. */
    private inicializarAmbiente(resp: any) {
        const mradicacion = resp.mradicacion;
        if (resp.tiemposession != null && resp.tiemposession !== undefined) {
            mradicacion.ts = resp.tiemposession;
        }
        //  Lista de roles del usuario.
        this.appService.llenarRolesUsuario(mradicacion.roles);
        // crea y fija radicacion del usuario en LocalStorage
        this.appService.fijarRadicacion(mradicacion);

        // Fija datos de radicacion del usuario en el singleton de servicios.
        this.appService.dtoServicios.actualizarRadicacion(mradicacion);

        if (this.appService.crol === undefined || this.appService.lrolesusuario.length === 0) {
            this.msgs.push({ id: uuidv4(), severity: 'error', summary: 'USUARIO NO TIENE DEFINIDO ROLES DE TRABAJO ' });
            this.appService.dtoServicios.mostrarMensaje(null, false, this.msgs);
            return;
        }

        // Verifica el cambio de password
        this.validaCambioPassword(mradicacion);
        // ejecuta consulta del menu del primer rol

        // this.appService.consultarMenu();
    }

    validaCambioPassword(mradicacion: any) {
        const cambio = mradicacion.pss;

        if (cambio !== null && cambio === '1') {
            this.appService.cambiopassword = true;
            this.router.navigate(['change-password']);
        } else {
            this.appService.consultarMenu();

            if (!this.appService.validarotp && !this.appService.cambiopassword) {
                this.msgs.push({ id: uuidv4(), severity: 'success', summary: 'INGRESO EXITOSO, BIENVENIDO: ' + this.appService.dtoServicios.mradicacion.cusuario });
                this.appService.dtoServicios.mostrarMensaje(null, false, this.msgs);
            } else {
                this.msgs.push({
                    id: uuidv4(), severity: 'success', summary: 'LOGIN EXITOSO, VALIDACIÓN DOBLE FACTOR DE AUTENTICACIÓN (2FA)'
                });
                this.appService.dtoServicios.mostrarMensaje(null, false, this.msgs);
            }

            if (this.appService.isMultiTab) {
                this.router.navigate(['postlogintabs'], { skipLocationChange: this.appService.dtoServicios.skipLocationChange });
            } else {
                this.router.navigate(['postlogin'], { skipLocationChange: this.appService.dtoServicios.skipLocationChange });
            }
        }
    }


    changeStatus(value: boolean) {
        this.saveUsername = value;
        console.log("hola" + this.inputType)

        //alert("aflicion");
        //let elemento: any = document.getElementById('myInput');
        //elemento.type = "text";

        this.password.nativeElement.at

        if (this.isActive) {
            this.isActive = false;

        } else {
            this.isActive = true;

        }
    }

    refactpassword() {
        let length: number = this.contraseniaAux.length;
        this.appService.modelo.p = this.appService.modelo.p + this.contraseniaAux;
        if (length == 0) {
            this.appService.modelo.p = '';
        } else {
            this.contraseniaAux = this.contraseniaAux.replace(/./g, "•");
            this.appService.modelo.p = this.appService.modelo.p.replaceAll("•", "");
        }
    }
}
