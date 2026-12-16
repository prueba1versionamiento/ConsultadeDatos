import { AfterViewInit, Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { DocsTransaccionComponent } from '@cima/modulos/documentos/util/docstransaccion/componentes/docsTransaccion.component';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { DocsTransaccionModule } from '@cima/modulos/documentos/util/docstransaccion/docsTransaccion.module';
import { Message } from '@cima/libreria/Message';
import { v4 as uuidv4 } from 'uuid';

@Component({
    selector: 'app-cartera-por-vencer',
    templateUrl: 'actaSolicitudes.html',
    standalone: true,
    imports: [SharedModule, JasperModule, DocsTransaccionModule],
})
export class ActaSolicitudesComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild(DocsTransaccionComponent, { static: false })
    docsportransaccion: DocsTransaccionComponent;

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild('acta_aprobacion', { static: false })
    public actaaprobacion: JasperComponent;

    public lsucursales: SelectItem[] = [{ label: '...', value: null }];

    public lagenciastotal: any = [];

    public lagencias: SelectItem[] = [{ label: '...', value: null }];

    public btnGuardar: Boolean = true;

    public generarReporte: Boolean = false;

    public actualFecha: Date = new Date();

    public mostrarnumeroacta: boolean = false;

    public mensajereporte: string = null;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'ACTASOLICITUDES', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();


        if (this.tran === 613 || this.tran === 637) {
            let fcontable = this.integerToDate(Number(this.appService.dtoServicios.mradicacion.fcontable));
            this.actualFecha.setDate(fcontable.getDate() - 1);

            this.mcampos.fechaaprobacion = fcontable;
            this.btnGuardar = false;
        } else {
            this.actualFecha = new Date(this.fechaactual);
            this.mcampos.fechaaprobacion = this.fechaactual;
        }


    }

    ngAfterViewInit() {
        if (this.tran == 613 || this.tran === 637) {
            this.componentedocs = this.docsportransaccion;
            this.componentedocs.cmodulodocs = 7;
            this.componentedocs.ctransacciondocs = 613;
            this.componentedocs.esRequerido = false;
            this.generarReporte = true;
            this.componentedocs.reemision = this.tran === 637;
        }
    }

    crearNuevo() {
    }

    actualizar() {
    }

    eliminar() {
    }

    cancelar() {
    }

    // Inicia CONSULTA *********************
    consultar() {
        if (this.tran === 613 || this.tran === 637) {
            if (this.estaVacio(this.mfiltros.csucursal)) {
                super.mostrarMensajeError("SUCURSAL REQUERIDA");
                return;
            }

            if (this.estaVacio(this.mcampos.fechaaprobacion)) {
                super.mostrarMensajeError("FECHA REQUERIDA");
                return;
            }
            super.consultar();
            this.crearDtoConsulta();
        }
    }

    public crearDtoConsulta() {
        this.mostrarnumeroacta = false;
        this.componentedocs.lregistros = [];
        this.componentedocs.mensajeNotFoundResults = "No se han encontrado resultados";

        const rqConsulta: any = new Object();
        rqConsulta.cmodulo = this.mod;
        rqConsulta.ctransaccion = this.tran;
        rqConsulta.CODIGOCONSULTA = 'VERIFICACIONACTASAPROB';
        rqConsulta.factaaprobacion = super.fechaToInteger(this.mcampos.fechaaprobacion);
        rqConsulta.csucursalcred = this.mfiltros.csucursal;

        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API }).subscribe(
            resp => {
                //presenta errores
                this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false });
                if (resp.cod !== 'OK') {
                    return;
                }
                if (resp.ACTASAPROBADAS) {
                    this.mostrarnumeroacta = true;
                    this.consultarDocs();
                } else {
                    this.componentedocs.mensajeNotFoundResults = "En la fecha seleccionada  " + super.fechaToString(this.mcampos.fechaaprobacion) + ", no se han registrado créditos aprobados en el sistema";
                }
            }, error => {
                this.appService.dtoServicios.manejoError(this.tabid, error);
            }
        );
    }


    consultarDocs() {
        this.rqMantenimiento.auxcsucursal = this.mfiltros.csucursal;
        this.rqMantenimiento.auxfactaaprobacion = super.fechaToInteger(this.mcampos.fechaaprobacion);
        this.componentedocs.valoridrelacionado = super.fechaToInteger(this.mcampos.fechaaprobacion) + "-" + this.mfiltros.csucursal;

        let fcontable = this.integerToDate(Number(this.appService.dtoServicios.mradicacion.fcontable));
        fcontable.setDate(fcontable.getDate() - 1);

        if (fcontable.getTime() >= this.mcampos.fechaaprobacion.getTime()) {
            this.componentedocs.disabledButtonPDF = false;
        } else {
            this.componentedocs.disabledButtonPDF = true;
        }
        this.componentedocs.consultarDocumentos();
    }

    validaFiltrosConsulta(): boolean {
        return true;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
    }

    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        if (this.tran == 613 || this.tran === 637) {
            this.lmantenimiento = []; // Encerar Mantenimiento
            //this.crearDtoMantenimiento();
            super.grabar({ muestraexito: false });
        }
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        if (resp.cod === 'OK') {
            if (this.tran === 613) {
                this.componentedocs.consultarDocumentos();
                if (!this.estaVacio(resp.msgadvertencia)) {
                    this.mensajereporte = resp.msgadvertencia;
                }
            }

            if (this.tran === 637) {
                this.componentedocs.consultarDocumentos();
                if (!this.estaVacio(resp.msgadvertencia)) {
                    this.mensajereporte = resp.msgadvertencia;
                }
            }
        } else {
            this.mcampos.auxcsecuencia = null;
            this.componentedocs.reemision = this.tran === 637;
        }
    }

    descargarReporteActaAprobacion(): void {
        this.actaaprobacion.nombreReporteJasper = '7/actaaprobacion.jasper';
        this.actaaprobacion.nombreArchivo = 'ACTA-APROBACION';
        this.actaaprobacion.parametros.csucursalcred = this.mfiltros.csucursal + '|long';
        this.actaaprobacion.parametros.factaaprobacion = super.fechaToInteger(this.mcampos.fechaaprobacion) + '|long';
        this.actaaprobacion.generaReporteCore();
    }

    descargarDocsReporte(event: any): void {
        if (!this.estaVacio(event)) {
            if (!this.estaVacio(this.mensajereporte)) {
                const msgs: Message[] = [];
                msgs.push({
                    id: uuidv4(),
                    severity: "warn",
                    summary: this.mensajereporte
                });
                this.appService.dtoServicios.mostrarMensaje(this.tabid, false, msgs);
                this.mensajereporte = null;
            } else {
                const msgs: Message[] = [];
                msgs.push({
                    id: uuidv4(),
                    severity: "success",
                    summary: 'TRANSACCIÓN FINALIZADA CORRECTAMENTE'
                });
                this.appService.dtoServicios.mostrarMensaje(this.tabid, false, msgs);
            }


        } else {
            if (this.tran === 613) {
                this.componentedocs.postQueryDocs = true;
                return this.grabar();
            }

            if (this.tran === 637) {
                if (this.estaVacio(this.mcampos.auxcsecuencia)) {
                    this.mostrarMensajeError('NÚMERO DE ACTA REQUERIDO');
                    return;
                }
                this.componentedocs.reemision = false;
                this.rqMantenimiento.auxcsecuencia = this.mcampos.auxcsecuencia;
                this.componentedocs.postQueryDocs = true;
                this.grabar();
            }
        }

    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
        consultaSucursal.cantidad = 100;
        this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

        const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
        consultaAgencia.cantidad = 500;
        this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagenciastotal, this.llenarAgenciasTodas, null, this.componentehijo);

        this.ejecutarConsultaCatalogos();
    }

    public llenarAgenciasTodas(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
        componente.lagenciastotal = pListaResp;
    }

    fijarListaAgencias(csucursal: any) {
        this.lagencias = [];

        for (const i in this.lagenciastotal) {
            if (this.lagenciastotal.hasOwnProperty(i)) {
                const reg: any = this.lagenciastotal[i];
                if (reg !== undefined && reg.value !== null && reg.pk.csucursal === Number(csucursal)) {
                    this.lagencias.push({ label: reg.nombre, value: reg.pk.cagencia });
                }
            }
        }
        if (!this.estaVacio(this.mcampos.csucursal)) {
            this.mcampos.cagencia = this.lagencias[0].value;
        }

    }

    onDateSelect(event: { originalEvent: Event, value: Date }) {
        this.mcampos.auxcsecuencia = null;
        this.componentedocs.reemision = this.tran === 637;
        this.consultar();
    }



}
