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
import { JasperModule } from '../../../../../../../util/componentes/jasper/jasper.module';
import { DocsTransaccionModule } from "../../../../../../documentos/util/docstransaccion/docsTransaccion.module";


@Component({
    selector: 'app-bovedabanco-sub',
    templateUrl: '_BovedaBanco.html',
    standalone: true,
    imports: [SharedModule, JasperModule, LovUsuariosComponent, DocsTransaccionModule],
})
export class BovedaBancoComponent extends BaseComponent implements OnInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovUsuariosComponent, { static: false })
    private lovusuarios: LovUsuariosComponent;

    @ViewChild('apertura', { static: false })
    public jasperapertura: JasperComponent;

    @ViewChild(DocsTransaccionComponent, { static: true })
    docsportransaccion: DocsTransaccionComponent;

    public lnivel: SelectItem[] = [{ label: '...', value: null }];

    public esDocumentoS3 = false;

    public consumirS3 = false;

    public ocultarfinicio = false;

    public esCargaDeArchivo = false;

    public firmar: boolean = false;

    public CMODULO_CAJA = 4;

    public esReemision = false;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'REPORTEAPERTURA', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);

        this.mfiltros.finicio = this.fechaactual;
        this.mfiltros.ffin = this.fechaactual;
        this.obtenerTransaccionActual();
    }

    ngAfterViewInit() {
        this.consultarDocumentosS3(this.mfiltros.ffin);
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

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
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

    mostrarLovUsuarios(): void {
        if (this.tran != 671 && this.tran != 672) {
            this.lovusuarios.mostrarSucursal = false;
            this.lovusuarios.mfiltrosigual.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
        }
        this.lovusuarios.consultar();
        this.lovusuarios.showDialog();

    }

    fijarLovUsuariosSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mfiltros.cusuario = reg.registro.mdatos.cusuario;
            this.mfiltros.cpersona = reg.registro.mdatos.cpersona;
            this.mcampos.npersona = reg.registro.mdatos.npersona;
        }
    }

    public descargarReporte(): void {
        this.setearFechaFin();
        if (this.tran === 639 || this.tran === 669 || this.tran === 672) {
            this.jasperapertura.nombreReporteJasper = '4/depositoenbancoboveda.jasper';
            this.jasperapertura.nombreArchivo = 'SALIDA A BOVEDA DESDE BANCO';
        } else {
            this.jasperapertura.nombreReporteJasper = '4/ingresodebancoboveda.jasper';
            this.jasperapertura.nombreArchivo = 'INGRESO A BOVEDA DESDE BANCO';
        }

        // Agregar parametros
        this.jasperapertura.parametros.fcorte = this.fechaToInteger(this.mfiltros.finicio);
        this.jasperapertura.parametros.usuariocajero = this.appService.dtoServicios.mradicacion.cusuario;
        // this.jasperapertura.parametros.nreporte = this.titulo;
        if (this.tran === 669 || this.tran === 670 || this.tran === 671 || this.tran === 672) {
            if (this.mfiltros.cusuario == null) {
                this.mostrarMensajeError('ESCOJA EL USUARIO PARA PODER GENERAR EL REPORTE');
                return;
            }
            this.jasperapertura.parametros.usuariocajero = this.mfiltros.cusuario;
        }

        // this.jasperapertura.generaReporteCore();
        this.jasperapertura.generaReporteCoreObservable().subscribe({
            next: (data) => {
                if (this.consumirS3 && this.jasperapertura.formatoexportar === "pdf") {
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
        if (this.tran === 640 || this.tran === 639) {
            this.jasperapertura.parametros.firmar = this.firmar;
        }
    }

    private obtenerTransaccionActual(): void {
        if (this.tran === 640 || this.tran === 639) {
            this.consumirS3 = true;
            this.ocultarfinicio = true;
            this.firmar = true;
        }
    }

    public moveDate(fechaInicio: Date): void {
        this.consultarDocumentosS3(fechaInicio);
    }

    private consultarDocumentosS3(fechaInicio: Date): void {
        // if(!this.consumirS3){
        //     return;
        // }
        // const fbuscar = this.fechaToInteger(fechaInicio);
        // this.llenarInformacionComponenteDocs(fbuscar);
        // this.componentedocs.cargarTiposDocumetosRegistroParamObservable().subscribe({
        //     next: (data) => {
        //         this.verificarExistenciaS3();
        //     },
        //     error: (error) => {
        //     },
        //     complete: () => {
        //     }
        // });
    }

    private llenarInformacionComponenteDocs(fechaBuscar: number): void {
        this.componentedocs = this.docsportransaccion;
        this.componentedocs.cmodulodocs = this.mod;
        this.componentedocs.ctransacciondocs = this.tran;
        const idRelacion = this.appService.dtoServicios.mradicacion.cusuario + "-" + this.appService.dtoServicios.mradicacion.csucursal + "-" + fechaBuscar;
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

    private subirDocumentoS3(): void {
        this.esCargaDeArchivo = true;
        this.esReemision = true;
        const fechaSeleccionadaInteger = this.fechaToInteger(this.mfiltros.finicio);
        const idRelacion = this.jasperapertura.parametros.usuariocajero + "-" + this.appService.dtoServicios.mradicacion.csucursal + "-" + fechaSeleccionadaInteger;
        this.componentedocs.valoridrelacionado = idRelacion;
        this.rqMantenimiento.esCargaDeArchivo = this.esCargaDeArchivo;
        this.rqMantenimiento.esReemision = this.esReemision;
        this.rqMantenimiento.mdatos.bytesPdf = this.jasperapertura.bytesPdf;
        this.rqMantenimiento.cmodulo = this.CMODULO_CAJA;
        this.rqMantenimiento.ctransaccion = this.tran;
        this.rqMantenimiento.fechaSeleccionadaInteger = fechaSeleccionadaInteger;
        super.grabar();
    }

    public actualizarFiltros(transaccion: number) {
        this.tran = transaccion;
        this.obtenerTransaccionActual();
    }

}
