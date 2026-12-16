import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { LovPersonasComponent } from '../../../../../../personas/lov/personas/componentes/lov.personas.component';
import { LovUsuariosComponent } from '../../../../../../seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { DocsTransaccionComponent } from '@cima/modulos/documentos/util/docstransaccion/componentes/docsTransaccion.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '../../../../../../../util/componentes/jasper/jasper.module';
import { DocsTransaccionModule } from "../../../../../../documentos/util/docstransaccion/docsTransaccion.module";

@Component({
    selector: 'app-concierre-caja-sub',
    templateUrl: '_controlCierreCaja.html',
    standalone: true,
    imports: [SharedModule, JasperModule, LovUsuariosComponent, DocsTransaccionModule],
})
export class ControlCierreCajaComponent extends BaseComponent implements OnInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovPersonasComponent, { static: false })
    private lovPersonas: LovPersonasComponent;

    @ViewChild(LovUsuariosComponent, { static: false })
    private lovUsuarios: LovUsuariosComponent;

    @ViewChild('vista', { static: false })
    public jasper: JasperComponent;

    @ViewChild(DocsTransaccionComponent, { static: true })
    docsportransaccion: DocsTransaccionComponent;

    public esDocumentoS3 = false;
    public consumirS3 = false;
    public ocultarfinicio = false;
    public todasLasSucursales = true;
    public esCargaDeArchivo = false;
    public firmar: boolean = false;
    public CMODULO_CAJA = 4;
    public esReemision = false;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'CONTROLCIERRECAJA', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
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

    }

    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
    }

    public postCommit(resp: any) {
        if (resp.cod == 'OK') {
            // this.consultarDocumentosS3(this.mfiltros.ffin);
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
        } else {
            this.jasper.parametros.csucursalope = this.appService.dtoServicios.mradicacion.csucursal;
            this.jasper.parametros.cagenciaope = this.appService.dtoServicios.mradicacion.cagencia;
            if (this.tran === 715) {
                this.jasper.parametros.cusuario1 = '0';
            } else if (this.tran === 745 || this.tran === 665) {
                this.jasper.parametros.cusuario1 = this.mfiltros.cusuario;
            } else {
                this.jasper.parametros.cusuario1 = this.mfiltros.cusuario;
                if (this.mfiltros.cusuario === undefined) {
                    this.jasper.parametros.cusuario1 = this.appService.dtoServicios.mradicacion.cusuario;
                }
            }
        }
        this.jasper.parametros.finicio = this.fechaToInteger(this.mfiltros.finicio);
        this.jasper.parametros.ffin = this.fechaToInteger(this.mfiltros.ffin);
        // this.jasper.generaReporteCore();
        this.jasper.generaReporteCoreObservable().subscribe({
            next: (data) => {
                if (this.consumirS3 && this.jasper.formatoexportar === "pdf") {
                    this.llenarInformacionComponenteDocs(this.fechaToInteger(this.mfiltros.ffin));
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
        this.esReemision = true;
        const fechaSeleccionadaInteger = this.fechaToInteger(this.mfiltros.ffin);
        const idRelacion = this.jasper.parametros.cusuario1 + "-" + this.appService.dtoServicios.mradicacion.csucursal + "-" + fechaSeleccionadaInteger;
        this.componentedocs.valoridrelacionado = idRelacion;
        this.rqMantenimiento.esCargaDeArchivo = this.esCargaDeArchivo;
        this.rqMantenimiento.esReemision = this.esReemision;
        this.rqMantenimiento.mdatos.bytesPdf = this.jasper.bytesPdf;
        this.rqMantenimiento.cmodulo = this.CMODULO_CAJA;
        this.rqMantenimiento.ctransaccion = this.tran;
        this.rqMantenimiento.fechaSeleccionadaInteger = fechaSeleccionadaInteger;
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
        if (!this.consumirS3) {
            return;
        }
        this.mfiltros.finicio = this.mfiltros.ffin;
        this.consultarDocumentosS3(fechaFin);
    }

    private consultarDocumentosS3(fechaFin: Date): void {
    }

    private llenarInformacionComponenteDocs(fechaBuscar: number): void {
        this.componentedocs = this.docsportransaccion;
        this.componentedocs.cmodulodocs = this.mod;
        this.componentedocs.ctransacciondocs = this.tran;
        const cusuariodoc = '0';
        const idRelacion = cusuariodoc + "-" + this.appService.dtoServicios.mradicacion.csucursal + "-" + fechaBuscar;
        this.componentedocs.valoridrelacionado = idRelacion;
    }

    private verificarExistenciaS3(): void {
        if (!this.estaVacio(this.componentedocs.registro.idrelacionado)) {//subido al S3
            this.esDocumentoS3 = true;
            this.componentedocs.esRequerido = false;
        } else { //no esta subido al S3
            this.esDocumentoS3 = false;
        }
    }

    public actualizarFiltros(transaccion: number) {
        this.tran = transaccion;
        this.obtenerTransaccionActual();
    }
}
