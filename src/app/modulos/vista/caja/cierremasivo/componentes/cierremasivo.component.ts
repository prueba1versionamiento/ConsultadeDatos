import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { NgForm } from '@angular/forms';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';
import { FileUploadModule } from 'primeng/fileupload';


@Component({
    selector: 'app-cierre-masivo',
    templateUrl: 'cierremasivo.html',
    standalone: true,
    imports: [SharedModule, FileUploadModule]
})
export class CierreMasivoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    public lsocios = [];
    public saldocierre = 0;
    public montocierre = 0;
    public penalidadCuentaAcumulacion = false;
    public aplicarpenalidad = false;
    public lcausalcierre: SelectItem[] = [{ label: '...', value: null }];

    public listaRegistrosCerrados: any = [];
    public listaRegistrosErrores: any = [];
    public migrado: String = "";
    public archivoErrores: boolean;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'ABSTRACT', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();
    }

    ngAfterViewInit() {
    }

    actualizar() {
        super.actualizar();
    }

    // Inicia CONSULTA *********************
    consultar() {

    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        const objresp = resp['VISTA'];
        if (objresp !== undefined) {
            this.mcampos.npersona = objresp.nombre;
        }
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        if (this.estaVacio(this.rqMantenimiento.archivobytes)) {
            this.mostrarMensajeError('ARCHIVO REQUERIDO');
            return;
        }
        this.lmantenimiento = []; // Encerar Mantenimiento
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
        super.grabar({ multiplecommit: false });

        if (this.estaVacio(this.rqMantenimiento.coperacion)) {
            this.mostrarMensajeError('NÚMERO DE CUENTA (OPERACIÓN) A CERRAR REQUERIDA');
            return;
        }
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.rqMantenimiento.penalidad = 0;
        this.rqMantenimiento.monto = this.montocierre;
        this.rqMantenimiento.permitemontocero = 'Y';
        if (this.aplicarpenalidad) {
            this.rqMantenimiento.penalidad = this.mcampos.penalidad;
        }
        this.crearDtoMantenimiento();
        super.grabar({ multiplecommit: false });
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1, true);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        if (resp.cod == "OK") {
            this.listaRegistrosCerrados = resp.listaRegistrosCerrados;
            this.migrado = resp.migrado;
            this.listaRegistrosErrores = resp.listaRegistrosErrores;
            this.archivoErrores = resp.archivoErrores;
        }
    }

    public calcularPenalidad() {
        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = 'PENALIDADCUENTAACUMULACION';
        rqConsulta.coperacion = this.mcampos.coperacionvista;
        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe(
                resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        return;
                    }
                    this.mcampos.penalidad = resp.penalidad;
                    this.mcampos.penalidadcalculada = resp.penalidad;
                    this.montocierre = this.saldocierre - this.mcampos.penalidad;
                    this.mcampos.interesesacumpagados = 0;
                    if (!this.estaVacio(resp.interesesacumpagados)) {
                        this.mcampos.interesesacumpagados = resp.interesesacumpagados;
                    }
                    if (!this.estaVacio(this.mcampos.penalidad) && this.mcampos.penalidad > 0) {
                        this.aplicarpenalidad = true;
                    }
                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });
    }

    public consultarDatosOperacion() {
        this.mcampos.npersona = null;
        this.mcampos.cpersona = null;
        this.mcampos.cmoneda = null;

        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = 'OPERACIONVISTACAJA';
        rqConsulta.coperacion = this.mcampos.coperacionvista;

        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe(
                resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        return;
                    }
                    this.mcampos.npersona = resp.OPERACION.n_persona;
                    this.mcampos.cpersona = resp.OPERACION.cpersona;
                    this.mcampos.cmoneda = resp.OPERACION.cmoneda;
                    this.rqMantenimiento.cmoneda = resp.OPERACION.cmoneda;
                    this.rqMantenimiento.coperacion = this.mcampos.coperacionvista;
                    this.consultaSaldoCierre();
                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });
    }

    /**
     * La consulta se ejecuta en lov de operaciones vista.
     */
    public manejarDatosLovOperacionVista(resp: any) {
        if (resp.cod !== 'OK') {
            return;
        }
        this.mcampos.cpersona = resp.OPERACION.cpersona;
        this.mcampos.cmoneda = resp.OPERACION.cmoneda;
        this.mcampos.coperacionvista = resp.OPERACION.coperacionvista;
        this.rqMantenimiento.cmoneda = resp.OPERACION.cmoneda;
        this.rqMantenimiento.coperacion = this.mcampos.coperacionvista;
        this.consultaSaldoCierre();
    }
    consultarPersona() {
        if (this.estaVacio(this.rqMantenimiento.coperacion)) {
            this.mcampos.npersona = null;
            return;
        }
        this.lconsulta = [];
        this.encerarConsulta();
        this.rqConsulta.mdatos = {};
        const mfiltrosoperacion = {};
        mfiltrosoperacion['pk'] = this.rqMantenimiento.coperacion;

        const consulta = super.crearConsulta('TvisOperacion', 'N', 't.nombre', mfiltrosoperacion, null);
        this.addConsultaPorAlias('VISTA', consulta);
        super.consultar();
    }

    public consultaSaldoCierre() {
        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = 'SALDO-CIERRE';
        rqConsulta.coperacion = this.mcampos.coperacionvista;

        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe(
                resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        return;
                    }
                    this.saldocierre = resp.efectivo;
                    this.montocierre = this.saldocierre;
                    this.penalidadCuentaAcumulacion = false;
                    if (!this.estaVacio(resp.penalidadCuentaAcumulacion)) {
                        this.penalidadCuentaAcumulacion = resp.penalidadCuentaAcumulacion;
                    }
                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });
    }

    /**Manejo respuesta de consulta de catalogos. */
    private manejaRespuestaCausal(resp: any) {
        if (resp.cod === 'OK') {
            this.llenaListaCatalogo(this.lcausalcierre, resp.CAUSAL, 'pk', false);
            if (resp.CAUSAL !== null) {
                this.rqMantenimiento.ccausalcierre = this.lcausalcierre[0].value;
            }
        }
    }

    consultarCatalogos(): any {
        // Consulta bancos en los retiros en cheque
        this.limpiarMensajes();
        this.lconsulta = [];
        this.rqConsulta.CODIGOCONSULTA = null;

        const consCausal = super.crearConsulta('TvisCausalCierre', 'Y', 't.pk', {}, {});
        this.addConsultaPorAlias('CAUSAL', consCausal);

        this.appService.dtoServicios.ejecutarConsultaRest(this.getRequestConsulta('C'), { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe(
                resp => {
                    this.limpiarMensajes();
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    this.manejaRespuestaCausal(resp);
                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });

    }

    public actualizarMontoCierre() {
        if (this.aplicarpenalidad) {
            this.mcampos.penalidad = this.mcampos.penalidadcalculada;
            this.montocierre = this.saldocierre - this.mcampos.penalidad;
        } else {
            this.montocierre = this.saldocierre;
            this.mcampos.penalidad = 0;
        }
    }

    validaGrabar() {
        return super.validaGrabar();
    }
    onSelectArchivo(event) {
        const file = event.files[0];
        this.rqMantenimiento.nombrearchivo = file.name;
        this.nombreArchivoGeneral = file.name;
        this.rqMantenimiento.extension = file.name.substr(file.name.lastIndexOf('.') + 1);

        const fReader = new FileReader();
        fReader.addEventListener('loadend', this.actualizaArchivo);
        fReader.readAsDataURL(file);
    }

    actualizaArchivo = (event) => {
        this.rqMantenimiento.archivobytes = event.srcElement.result.split('base64,')[1];
    }

    onCancelArchivo(event) {
        this.rqMantenimiento.nombrearchivo = null;
        this.rqMantenimiento.extension = null;
        this.rqMantenimiento.archivobytes = null;
        this.nombreArchivoGeneral = null;
    }
}
