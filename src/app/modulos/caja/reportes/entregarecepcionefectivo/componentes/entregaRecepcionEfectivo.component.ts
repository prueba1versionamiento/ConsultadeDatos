import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { DocsTransaccionComponent } from '@cima/modulos/documentos/util/docstransaccion/componentes/docsTransaccion.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '../../../../../util/componentes/jasper/jasper.module';
import { DocsTransaccionModule } from "../../../../documentos/util/docstransaccion/docsTransaccion.module";

@Component({
    selector: 'app-entrega-recepcion-efectivo',
    templateUrl: 'entregaRecepcionEfectivo.html',
    standalone: true,
    imports: [SharedModule, JasperModule, LovUsuariosComponent, DocsTransaccionModule]
})
export class EntregaRecepcionEfectivoComponent extends BaseComponent implements OnInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovUsuariosComponent, { static: false })
    private lovUsuarios: LovUsuariosComponent;

    @ViewChild('reptransacefe', { static: false })
    public jasper: JasperComponent;

    @ViewChild(DocsTransaccionComponent, { static: true })
    docsportransaccion: DocsTransaccionComponent;

    public lnivel: SelectItem[] = [{ label: '...', value: null }];

    public lsucursales: SelectItem[] = [{ label: '...', value: null }];
    public lagenciastotal: SelectItem[] = [{ label: '...', value: null }];
    public lagencias: SelectItem[] = [{ label: '...', value: null }];

    public permitirTodo = false;
    public permitirAgencia = false;
    public todasLasSucursales = true;
    public esDocumentoS3 = false;
    public consumirS3 = false;
    public esCargaDeArchivo = false;
    public idRelacion = "";
    public firmar: boolean = false;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'DEPCHEQUE', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);

        this.mfiltros.finicio = this.fechaactual;
        this.mfiltros.ffin = this.fechaactual;
        this.obtenerTransaccionActual();
        this.consultarCatalogos();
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
    }

    consultarCatalogos(): void {
        this.encerarConsultaCatalogos();

        const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
        consultaSucursal.cantidad = 50;
        this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

        const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
        consultaAgencia.cantidad = 500;
        this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagenciastotal, this.llenarAgenciasTodas, null, this.componentehijo);

        this.ejecutarConsultaCatalogos();
        const mfiltroparametrosReporteTodo = {
            't.pk.codigo =': "'REPORTEPERMITIRTODO'"
        };
        const consultaParamReporteTodo = super.crearConsulta('TvisParametros', 'N', 't.pk', null, mfiltroparametrosReporteTodo);
        this.addConsultaPorAlias('REPORTEPERMITIRTODO', consultaParamReporteTodo);

        const mfiltroparametrosReporteAgencia = {
            't.pk.codigo =': "'REPORTEPERMITIRAGENCIA'"
        };
        const consultaParamReporteAgencia = super.crearConsulta('TvisParametros', 'N', 't.pk', null, mfiltroparametrosReporteAgencia);
        this.addConsultaPorAlias('REPORTEPERMITIRAGENCIA', consultaParamReporteAgencia);
        super.consultar();
    }

    public llenarAgenciasTodas(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
        componente.lagenciastotal = pListaResp;
        componente.consultar();
    }

    fijarListaAgencias(csucursal: any) {
        this.lagencias = [];
        if (this.mcampos.sucinicio != undefined && this.mcampos.sucinicio != null)
            this.mcampos.ageinicio = 1;
        else
            this.mcampos.ageinicio = null;
        this.lagencias.push({ label: '...', value: null });
        for (const i in this.lagenciastotal) {
            if (this.lagenciastotal.hasOwnProperty(i)) {
                const reg: any = this.lagenciastotal[i];
                if (reg !== undefined && reg.value !== null && reg.pk.csucursal === Number(csucursal)) {
                    this.lagencias.push({ label: reg.nombre, value: reg.pk.cagencia });
                }
            }
        }
    }

    validaFiltrosConsulta(): boolean {
        return true;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        if (resp.cod == 'OK') {

            if (typeof (resp.REPORTEPERMITIRAGENCIA) != "undefined") {
                let rolesAccionesAgencia = resp.REPORTEPERMITIRAGENCIA.texto != null ? resp.REPORTEPERMITIRAGENCIA.texto : "";
                let listaRolesPermitidosAgencia = rolesAccionesAgencia.split(",");
                listaRolesPermitidosAgencia.forEach(rol => {
                    if (rol == this.appService.crol) {
                        this.permitirAgencia = true;
                    }
                });
            }

            if (typeof (resp.REPORTEPERMITIRTODO) != "undefined") {
                let rolesAccionesTodo = resp.REPORTEPERMITIRTODO.texto != null ? resp.REPORTEPERMITIRTODO.texto : "";
                let listaRolesPermitidosTodo = rolesAccionesTodo.split(",");
                listaRolesPermitidosTodo.forEach(rol => {
                    if (rol == this.appService.crol) {
                        this.permitirTodo = true;
                    }
                });
            }
            if (!this.permitirTodo) {
                this.consultarDocumentosS3(this.mfiltros.ffin);
            }
        }
    }

    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
    }

    public postCommit(resp: any) {
        if (resp.cod == 'OK') {
            this.consultarDocumentosS3(this.mfiltros.finicio);
        }
    }

    /**Muestra lov de usuarios */
    mostrarLovUsuarios(): void {
        if (this.tran == 831) {
            this.lovUsuarios.mostrarSucursal = false;
            this.lovUsuarios.mfiltrosigual.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
        }
        this.lovUsuarios.showDialog();
    }

    /**Retorno de lov de usuarios. */
    fijarLovUsuariosSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mfiltros.cusuario = reg.registro.mdatos.cusuario;
            this.mfiltros.cpersona = reg.registro.mdatos.cpersona;
            this.mcampos.npersona = reg.registro.mdatos.npersona;
            this.consultarDocumentosS3(this.mfiltros.finicio);
        }
    }

    public descargarReporte(): void {
        this.jasper.nombreReporteJasper = '4/entrega_recepcion_efectivo.jasper';
        this.jasper.nombreArchivo = 'Entrega Recepción Efectivo';
        this.setearFechaFin();

        // Agregar parametros
        this.jasper.parametros.fcorte = this.fechaToInteger(this.mfiltros.finicio);
        if (this.permitirTodo) {

            if (this.mfiltros.cusuario != undefined && this.mfiltros.cusuario != null) {
                this.jasper.parametros.usuariocajero = this.mfiltros.cusuario //+ "|long";
            } else {
                this.mostrarMensajeError('SELECCIONE UN USUARIO')
                return;
            }
        } else {
            this.jasper.parametros.usuariocajero = this.appService.dtoServicios.mradicacion['cu'] //+ '|long';
        }
        this.jasper.parametros.nombrecajero = this.appService.dtoServicios.mradicacion['np'];
        this.jasper.parametros.cpersonaoperativo = this.appService.dtoServicios.mradicacion['cp'] + '|long';
        this.jasper.parametros.nombrerol = this.appService.nrol;
        this.jasper.generaReporteCoreObservable().subscribe({
            next: (data) => {
                if (this.consumirS3 && this.jasper.formatoexportar === "pdf") {
                    this.subirDocumentoS3();
                }
            },
            error: (error) => {
            },
            complete: () => {
            }
        });
    }

    private setearFechaFin(): void {
        if (this.tran === 801) {
            this.jasper.parametros.firmar = this.firmar;
        }
    }

    public descargarReporteBanco(): void {
        this.jasper.nombreReporteJasper = '4/depositoingresobancoboveda.jasper';
        this.jasper.nombreArchivo = 'Depósito Recepción Efectivo de Banco';

        // Agregar parametros
        this.jasper.parametros.fcorte = this.fechaToInteger(this.mfiltros.finicio);
        if (this.permitirTodo) {

            if (this.mfiltros.cusuario != undefined && this.mfiltros.cusuario != null) {
                this.jasper.parametros.usuariocajero = this.mfiltros.cusuario //+ "|long";
            } else {
                this.mostrarMensajeError('SELECCIONE UN USUARIO')
                return;
            }
        } else {
            this.jasper.parametros.usuariocajero = this.appService.dtoServicios.mradicacion['cu'] //+ '|long';
        }
        this.jasper.parametros.nombrecajero = this.appService.dtoServicios.mradicacion['np'];
        this.jasper.parametros.cpersonaoperativo = this.appService.dtoServicios.mradicacion['cp'] + '|long';
        this.jasper.parametros.nombrerol = this.appService.nrol;

        this.jasper.generaReporteCore();
    }

    private obtenerTransaccionActual(): void {
        if (this.tran === 801) {
            this.consumirS3 = true;
            this.firmar = true;
        }
    }

    public moveDate(fechaInicio: Date): void {
        if (this.permitirTodo) {
            if (this.estaVacio(this.mfiltros.cusuario)) {
                return;
            }
        }
        this.consultarDocumentosS3(fechaInicio);
    }

    private consultarDocumentosS3(fechaInicio: Date): void {
        if (!this.consumirS3) {
            return;
        }
        const fbuscar = this.fechaToInteger(fechaInicio);
        this.llenarInformacionComponenteDocs(fbuscar);
        this.componentedocs.cargarTiposDocumetosRegistroParamObservable().subscribe({
            next: (data) => {
                this.verificarExistenciaS3();
            },
            error: (error) => {
            },
            complete: () => {
            }
        });
    }

    private llenarInformacionComponenteDocs(fechaBuscar: number): void {
        this.idRelacion = "";
        this.componentedocs = this.docsportransaccion;
        this.componentedocs.cmodulodocs = this.mod;
        this.componentedocs.ctransacciondocs = this.tran;
        this.generarIdRelacion(fechaBuscar);
        this.componentedocs.valoridrelacionado = this.idRelacion;
    }

    private verificarExistenciaS3(): void {
        if (!this.estaVacio(this.componentedocs.registro.idrelacionado)) {//subido al S3
            this.esDocumentoS3 = true;
            this.componentedocs.esRequerido = false;
        } else { //no esta subido al S3
            this.esDocumentoS3 = false;
        }
    }

    private subirDocumentoS3(): void {
        this.esCargaDeArchivo = true;
        const fechaSeleccionadaInteger = this.fechaToInteger(this.mfiltros.finicio);
        this.generarIdRelacion(fechaSeleccionadaInteger);
        // const idRelacion = this.mfiltros.cusuario + "-" + fechaSeleccionadaInteger;
        this.componentedocs.valoridrelacionado = this.idRelacion;
        this.rqMantenimiento.esCargaDeArchivo = this.esCargaDeArchivo;
        this.rqMantenimiento.mdatos.bytesPdf = this.jasper.bytesPdf;
        super.grabar();
    }

    public generarIdRelacion(fechaBuscar: number): void {
        let cusuariocajero = "";
        let id = "";
        if (this.permitirTodo) {
            cusuariocajero = this.mfiltros.cusuario;
        } else {
            cusuariocajero = this.appService.dtoServicios.mradicacion['cu'];
        }
        id = cusuariocajero + "-" + this.appService.dtoServicios.mradicacion.csucursal + "-" + fechaBuscar;
        this.idRelacion = id;
    }
}
