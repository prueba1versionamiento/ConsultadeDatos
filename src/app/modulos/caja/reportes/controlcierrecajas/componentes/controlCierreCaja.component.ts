import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { LovPersonasComponent } from '../../../../personas/lov/personas/componentes/lov.personas.component';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { DocsTransaccionComponent } from '@cima/modulos/documentos/util/docstransaccion/componentes/docsTransaccion.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '../../../../../util/componentes/jasper/jasper.module';
import { DocsTransaccionModule } from "../../../../documentos/util/docstransaccion/docsTransaccion.module";

@Component({
    selector: 'app-concierre-caja',
    templateUrl: 'controlCierreCaja.html',
    standalone: true,
    imports: [SharedModule, JasperModule, LovUsuariosComponent, DocsTransaccionModule]
})
export class ControlCierreCajaComponent extends BaseComponent implements OnInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovPersonasComponent, { static: false })
    private lovPersonas: LovPersonasComponent;

    @ViewChild(LovUsuariosComponent, { static: false })
    private lovUsuarios: LovUsuariosComponent;

    @ViewChild('vista', { static: false })
    public jasper: JasperComponent;

    @ViewChild(DocsTransaccionComponent, { static: false })
    docsportransaccion: DocsTransaccionComponent;

    public lsucursales: SelectItem[] = [{ label: '...', value: null }];
    public lagenciastotal: SelectItem[] = [{ label: '...', value: null }];
    public lagencias: SelectItem[] = [{ label: '...', value: null }];
    public esDocumentoS3 = false;
    public consumirS3 = false;
    public ocultarfinicio = false;
    public todasLasSucursales = true;
    public esCargaDeArchivo = false;
    public firmar: boolean = false;

    public lventanilla: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'CONTROLCIERRECAJA', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();
        this.obtenerTransaccionActual();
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

    validaFiltrosConsulta(): boolean {
        return true;
    }

    /**Muestra lov de personas */
    mostrarLovPersona(): void {
        this.lovPersonas.showDialog();
    }

    /**Retorno de lov de personas. */
    fijarLovPersonaSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mfiltros.cpersona = reg.registro.cpersona;
            this.mcampos.npersona = reg.registro.nombre;
        }
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        if ((this.tran === 715) && !this.estaVacio(resp.CONSULTADOC)) {
            let reg = resp.CONSULTADOC[0];
            this.consultarDocumentosS3(this.mfiltros.ffin, reg.idrelacionado);
        } else {
            this.esDocumentoS3 = false;
        }
    }

    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
    }

    public postCommit(resp: any) {
        if (resp.cod == 'OK') {
            let idRelacion;
            if (this.tran === 715) {
                const fechaSeleccionadaInteger = this.fechaToInteger(this.mfiltros.ffin);
                idRelacion = this.jasper.parametros.cusuario1 + "-" + this.appService.dtoServicios.mradicacion.csucursal + "-" + this.appService.dtoServicios.mradicacion['cvent'] + "-" + fechaSeleccionadaInteger;
            }
            this.consultarDocumentosS3(this.mfiltros.ffin, idRelacion);
        }
    }

    /**Muestra lov de usuarios */
    mostrarLovUsuarios(): void {
        if (this.tran === 745) {
            this.lovUsuarios.mostrarSucursal = false;
            this.lovUsuarios.mfiltrosigual.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
            this.lovUsuarios.consultar();
        }
        this.lovUsuarios.showDialog();
    }

    /**Retorno de lov de usuarios. */
    fijarLovUsuariosSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mfiltros.cusuario = reg.registro.mdatos.cusuario;
            this.mcampos.npersona = reg.registro.mdatos.npersona;
        }
    }

    public actualizarTodasSucursales() {
        this.mcampos.sucinicio = null;
        this.mcampos.ageinicio = null;
    }

    consultarCatalogos(): void {
        this.encerarConsultaCatalogos();

        const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
        consultaSucursal.cantidad = 50;
        this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

        const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
        consultaAgencia.cantidad = 500;
        this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagenciastotal, this.llenarAgenciasTodas, null, this.componentehijo);

        if (this.tran === 715) {
            const filtros = {
                pk_csucursal: this.appService.dtoServicios.mradicacion.csucursal,
                pk_cagencia: this.appService.dtoServicios.mradicacion.cagencia,
                pk_ccompania: this.appService.dtoServicios.mradicacion.ccompania,
                //pk_cventanillaextension: this.appService.dtoServicios.mradicacion['cvent']
            }
            const consultaVentanilla = super.crearConsulta("TgenVentanillaExtension", "Y", "t.nombre", {}, {}, filtros);
            consultaVentanilla.cantidad = 1000;
            this.addConsultaCatalogos("VENTANILLA", consultaVentanilla, this.lventanilla, super.llenaListaCatalogo, 'pk.cventanillaextension', this.componentehijo, null, 'nombre');
        }

        this.ejecutarConsultaCatalogos();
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

    public descargarReporte(): void {

        this.jasper.encerar();
        this.setearFechaFin();
        this.jasper.nombreReporteJasper = '4/cierrecaja.jasper';
        this.jasper.nombreArchivo = 'CONTROL_CIERRE_CAJA';
        //Agregar parametros

        if (this.tran === 714 || this.tran === 665) {

            if (this.mcampos.sucinicio != undefined && this.mcampos.sucinicio != null) {
                this.jasper.parametros.csucursalope = this.mcampos.sucinicio;
            } else {
                this.jasper.parametros.csucursalope = 0;
            }
            if (this.mcampos.ageinicio != undefined && this.mcampos.ageinicio != null) {
                this.jasper.parametros.cagenciaope = this.mcampos.ageinicio;
            } else {
                this.jasper.parametros.cagenciaope = 0;
            }
            if (this.mfiltros.cusuario != undefined && this.mfiltros.cusuario != null) {
                this.jasper.parametros.cusuario1 = this.mfiltros.cusuario;
            } else {
                this.jasper.parametros.cusuario1 = '0';
            }
            this.jasper.parametros.cventanilla = 0;
        } else {
            this.jasper.parametros.csucursalope = this.appService.dtoServicios.mradicacion.csucursal;
            this.jasper.parametros.cagenciaope = this.appService.dtoServicios.mradicacion.cagencia;
            if (this.tran === 715) {
                this.jasper.parametros.cusuario1 = '0';
                this.jasper.parametros.cventanilla = this.mcampos.cventanillaextension;
            } else if (this.tran === 745 || this.tran === 665) {
                this.jasper.parametros.cusuario1 = this.mfiltros.cusuario;
                this.jasper.parametros.cventanilla = 0;
            } else {
                this.jasper.parametros.cusuario1 = this.mfiltros.cusuario;
                if (this.mfiltros.cusuario === undefined) {
                    this.jasper.parametros.cusuario1 = this.appService.dtoServicios.mradicacion.cusuario;
                }
            }
        }
        this.jasper.parametros.finicio = this.fechaToInteger(this.mfiltros.finicio);
        this.jasper.parametros.ffin = this.fechaToInteger(this.mfiltros.ffin);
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
        if (this.tran === 715) {
            this.jasper.parametros.firmar = this.firmar;
        }
    }

    private subirDocumentoS3(): void {
        this.esCargaDeArchivo = true;
        const fechaSeleccionadaInteger = this.fechaToInteger(this.mfiltros.ffin);
        let idRelacion;

        if (this.tran === 715) {
            idRelacion = this.jasper.parametros.cusuario1 + "-" + this.appService.dtoServicios.mradicacion.csucursal + "-" + this.appService.dtoServicios.mradicacion['cvent'] + "-" + fechaSeleccionadaInteger;
        } else {
            idRelacion = this.jasper.parametros.cusuario1 + "-" + this.appService.dtoServicios.mradicacion.csucursal + "-" + fechaSeleccionadaInteger;
        }

        this.componentedocs.valoridrelacionado = idRelacion;
        this.rqMantenimiento.esCargaDeArchivo = this.esCargaDeArchivo;
        this.rqMantenimiento.mdatos.bytesPdf = this.jasper.bytesPdf;
        super.grabar();
    }

    private obtenerTransaccionActual(): void {
        if (this.tran === 715) {
            this.consumirS3 = true;
            this.ocultarfinicio = true;
            this.firmar = true;
        }
    }

    public moveDate(fechaFin: Date): void {
        if ((this.tran === 715) && this.estaVacio(this.mcampos.cventanillaextension)) {
            this.mostrarMensajeError("SELECCIONE UNA VENTANILLA.");
            return;
        }

        if (!this.consumirS3) {
            return;
        }
        this.mfiltros.finicio = this.mfiltros.ffin;

        if (this.tran === 715) {
            this.verificarDocsTransaccion('0', fechaFin);
            return;
        } else {
            this.consultarDocumentosS3(fechaFin);
            return;
        }
    }

    private consultarDocumentosS3(fechaFin: Date, idrelacionado?: any): void {
        if (!this.consumirS3) {
            return;
        }
        const fbuscar = this.fechaToInteger(fechaFin);
        this.llenarInformacionComponenteDocs(fbuscar, idrelacionado);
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

    private llenarInformacionComponenteDocs(fechaBuscar: number, idRelacionadoCvent: any): void {
        this.componentedocs = this.docsportransaccion;
        this.componentedocs.cmodulodocs = this.mod;
        this.componentedocs.ctransacciondocs = this.tran;
        const cusuariodoc = '0';
        const idRelacion = cusuariodoc + "-" + this.appService.dtoServicios.mradicacion.csucursal + "-" + fechaBuscar;

        if (!this.estaVacio(idRelacionadoCvent)) {
            this.componentedocs.valoridrelacionado = idRelacionadoCvent;
        } else {
            this.componentedocs.valoridrelacionado = idRelacion;
        }
    }

    private verificarExistenciaS3(): void {
        if (!this.estaVacio(this.componentedocs.registro.idrelacionado)) {//subido al S3
            this.esDocumentoS3 = true;
            this.componentedocs.esRequerido = false;
        } else { //no esta subido al S3
            this.esDocumentoS3 = false;
        }
    }


    // Consulta que permite verificar si existe los documentos con las posibles conbinaciones de idrealacionado con y sin ventanilla extension
    verificarDocsTransaccion(cusuariodoc: string, fechaBuscar: any) {
        const fbuscar = this.fechaToInteger(fechaBuscar);
        const idRleacionaCventanilla = cusuariodoc + "-" + this.appService.dtoServicios.mradicacion.csucursal + "-" + this.appService.dtoServicios.mradicacion['cvent'] + "-" + fbuscar;
        const idRleaciona = cusuariodoc + "-" + this.appService.dtoServicios.mradicacion.csucursal + "-" + fbuscar;

        this.encerarConsulta();
        const mfiltroEsp: any = {};
        mfiltroEsp.csecuenciaparam = `in (select p.pk from TdocTipoTransaccion p where p.cmodulo = ${this.mod} and p.ctransaccion = ${this.tran} )`;
        mfiltroEsp.idrelacionado = `in ('${idRleacionaCventanilla}','${idRleaciona}')`;
        const consulta = super.crearConsulta('TdocTipoRegistro', 'Y', 't.pk', {}, mfiltroEsp);

        this.addConsultaPorAlias('CONSULTADOC', consulta);
        super.consultar();
    }
}
