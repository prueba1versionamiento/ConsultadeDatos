import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovOperacionPlazoComponent } from '@cima/modulos/plazo/lov/operacion/componentes/lov.operacionPlazo.component';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { environment } from 'src/environments/environment';
import { LovOperacionVistaComponent } from '@cima/modulos/vista/lov/operacion/componentes/lov.operacionVista.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-docs-digital',
    templateUrl: 'documentosOpeDigital.html',
    standalone: true,
    imports: [SharedModule, LovOperacionPlazoComponent, LovPersonasComponent, LovOperacionVistaComponent]
})
export class DocumentosOpeDigitalesComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovPersonasComponent, { static: false })
    private lovPersonas: LovPersonasComponent;

    @ViewChild(LovOperacionPlazoComponent, { static: false })
    private lovOperacion: LovOperacionPlazoComponent;

    @ViewChild(LovOperacionVistaComponent, { static: false })
    lovOperacionVista: LovOperacionVistaComponent;



    constructor(router: Router, appService: AppService) {
        super(router, appService, 'ABSTRACT', 'TPLAOPERACION', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        //
    }

    actualizar() {
        //
    }

    eliminar() {
        //
    }

    cancelar() {
        //
    }

    public selectRegistro(registro: any) {
        //
    }

    consultar() {
        this.consultarRegistros()
    }

    reenviarEmail(reg) {
        this.ejecutarTransaccion(reg, null, true)
    }
    firmadocumentos(reg) {
        this.ejecutarTransaccion(reg, true, null)
    }
    ejecutarTransaccion(reg, esfirma = null, esenvio = null) {
        const rqMantenemiento: any = new Object();
        rqMantenemiento.cmodulo = this.mod;
        rqMantenemiento.ctransaccion = this.tran;
        rqMantenemiento.identificacion = reg.identificacion;
        rqMantenemiento.coperacion = reg.coperacion
        rqMantenemiento.esfirma = esfirma
        rqMantenemiento.esenvio = esenvio

        this.appService.dtoServicios.ejecutarRestMantenimiento(rqMantenemiento, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe(
                resp => {
                    this.consultarRegistros(reg.coperacion, null);
                    if (resp.cod !== 'OK') {
                        this.mostrarMensajeError(resp.msgusu);
                        return;
                    }

                    this.mostrarMensajeSuccess(esenvio ? "CORREO ENVIADO" : "FIRMA REALIZADA");
                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });
    }


    consultaDocumentos() {
        this.fijarFiltrosConsulta()
        this.rqConsulta.CODIGOCONSULTA = 'APR_DPF_DIGITAL';
        super.consultar();
    }

    private fijarFiltrosConsulta() {

    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosRequeridos();
    }

    public postQuery(resp: any) {
    }

    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento

        super.grabar();
    }

    public postCommit(resp: any) {
        //super.postCommitEntityBean(resp);
    }
    public consultarRegistros(copereacion = null, etapa = null) {
        this.registro = []
        copereacion = this.mfiltrosigual.pk
        this.mcampos.cmoneda = null;
        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = 'APR_DPF_DIGITAL';
        rqConsulta.coperacion = copereacion
        rqConsulta.etapa = etapa
        rqConsulta.cmodulo = this.mod;
        rqConsulta.ctransaccion = this.tran;
        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe(
                resp => {
                    this.appService.dtoServicios.msgs = [];
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        return;
                    }
                    this.lregistros = resp.aperturaEstado
                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });
    }
    public consultarDatosOperacion() {

        this.consultarRegistros(this.mfiltrosigual.pk, null);
    }

    mostrarLovPersona(): void {
        this.lovPersonas.showDialog();
    }

    fijarLovPersonaSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cpersona = reg.registro.cpersona;
            this.mcampos.nombre = reg.registro.nombre;
            this.mcampos.identificacion = reg.registro.identificacion;
            if (this.mod === 5) {
                this.lovOperacionVista.mfiltros.cpersona = this.mcampos.cpersona;
                this.lovOperacionVista.consultar();
                this.lovOperacionVista.showDialog();
            }
            if (this.mod === 6) {
                this.lovOperacion.mfiltros.cpersona = this.mcampos.cpersona;
                this.lovOperacion.consultar();
                this.lovOperacion.showDialog();
            }

        }
    }

    mostrarLovOperacion(): void {
        if (this.estaVacio(this.mcampos.cpersona)) {
            this.mostrarMensajeInfo('SELECCIONE UN CLIENTE');
            return;
        }
        if (this.mod === 5) {
            this.lovOperacionVista.mfiltros.cpersona = this.mcampos.cpersona;
            this.lovOperacionVista.showDialog();
        }
        if (this.mod === 6) {
            this.lovOperacion.mfiltros.cpersona = this.mcampos.cpersona;
            this.lovOperacion.showDialog();
        }
    }

    fijarLovOperacionSelec(reg: any): void {
        this.limpiarMensajes();
        this.mfiltrosigual.pk = reg.registro.coperacion;
        this.consultarRegistros(reg.registro.coperacion, null);
    }
    fijarLovOperacionVistaSelec(reg: any): void {
        this.limpiarMensajes();
        this.mcampos.coperacionvista = reg.registro.coperacion;
        this.mfiltrosigual.pk = reg.registro.coperacion;
        this.consultarRegistros(reg.registro.coperacion, null);

    }
}
