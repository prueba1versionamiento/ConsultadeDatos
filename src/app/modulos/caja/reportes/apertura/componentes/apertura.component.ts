import { AfterViewInit, Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { DocsTransaccionComponent } from '@cima/modulos/documentos/util/docstransaccion/componentes/docsTransaccion.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { DocsTransaccionModule } from '@cima/modulos/documentos/util/docstransaccion/docsTransaccion.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
@Component({
    selector: 'app-apertura',
    templateUrl: 'apertura.html',
    standalone: true,
    imports: [SharedModule, JasperModule, LovUsuariosComponent, DocsTransaccionModule],
})
export class AperturaComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovUsuariosComponent, { static: false })
    private lovusuarios: LovUsuariosComponent;

    @ViewChild('apertura', { static: false })
    public jasperapertura: JasperComponent;

    @ViewChild(DocsTransaccionComponent, { static: true })
    docsportransaccion: DocsTransaccionComponent;

    public lnivel: SelectItem[] = [{ label: '...', value: null }];

    public idRelacionadoSeleccionado: string = '';

    public esDocumentoS3 = false;

    public consumirS3 = false;

    public ocultarfinicio = false;

    public esCargaDeArchivo = false;

    public idRelacion = "";

    public firmar: boolean = false;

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
            this.consultarDocumentosS3(this.mfiltros.ffin);
        }
    }

    mostrarLovUsuarios(): void {
        if (this.tran == 660 || this.tran == 661 || this.tran == 662) {
            this.lovusuarios.mostrarSucursal = true;
        } else {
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
        this.consultarDocumentosS3(this.mfiltros.ffin);
    }

    public descargarReporte(): void {
        this.jasperapertura.nombreReporteJasper = '4/aperturacaja.jasper';
        this.jasperapertura.nombreArchivo = 'REPORTE-APERTURA-CAJA';
        if (this.tran === 621) {
            this.jasperapertura.nombreArchivo = 'REPORTE-INCREMENTO-EFECTIVO-USUARIO';
        } else if (this.tran === 622) {
            this.jasperapertura.nombreArchivo = 'REPORTE-DISMINUCIÓN-EFECTIVO-USUARIO';
        }

        // Agregar parametros
        this.jasperapertura.parametros.finicio = this.fechaToInteger(this.mfiltros.finicio);
        this.jasperapertura.parametros.ffin = this.fechaToInteger(this.mfiltros.ffin);
        this.jasperapertura.parametros.nreporte = this.titulo;
        this.setearFechaFin();

        const ctransaccion = [];

        if (this.tran === 620) {
            ctransaccion.push(119);
            this.jasperapertura.parametros.ctr = ctransaccion;
        } else if (this.tran == 630) {
            ctransaccion.push(119);
            this.jasperapertura.parametros.cusuarioope = this.mfiltros.cusuario;
            this.jasperapertura.parametros.ctransacionope = 1;
            this.jasperapertura.parametros.ctr = ctransaccion;
        } else if (this.tran === 621 || this.tran === 901) {
            ctransaccion.push(113);
            ctransaccion.push(115);
            this.jasperapertura.parametros.detallleincrementodisminucion = 1;
            this.jasperapertura.parametros.ctr = ctransaccion;
        } else if (this.tran == 631) {
            ctransaccion.push(113);
            ctransaccion.push(115);
            this.jasperapertura.parametros.cusuarioope = this.mfiltros.cusuario;
            this.jasperapertura.parametros.ctransacionope = 1;
            this.jasperapertura.parametros.ctr = ctransaccion;
        } else if (this.tran === 622 || this.tran === 902) {
            ctransaccion.push(112);
            ctransaccion.push(117);
            this.jasperapertura.parametros.detallleincrementodisminucion = 2;
            this.jasperapertura.parametros.ctr = ctransaccion;
        }
        else if (this.tran === 641) {
            if (this.mfiltros.cusuario == null) {
                super.mostrarMensajeError('SELECCIONE EL USUARIO PARA PODER GENERAR EL REPORTE');
                return;
            }
            this.jasperapertura.nombreArchivo = 'INCREMENTO_BOVEDA_DESDE_CAJEROS';
            ctransaccion.push(112);
            ctransaccion.push(117);
            this.jasperapertura.parametros.detallleincrementodisminucion = 2;
            this.jasperapertura.parametros.ctr = ctransaccion;
            this.jasperapertura.parametros.ctransacionope = this.tran;
            this.jasperapertura.parametros.cusuarioope = this.mfiltros.cusuario;
        }
        else if (this.tran === 642) {
            if (this.mfiltros.cusuario == null) {
                super.mostrarMensajeError('SELECCIONE EL USUARIO PARA PODER GENERAR EL REPORTE');
                return;
            }
            this.jasperapertura.nombreArchivo = 'DISMINUCION_BOVEDA_A_CAJEROS';
            ctransaccion.push(113);
            ctransaccion.push(115);
            this.jasperapertura.parametros.detallleincrementodisminucion = 1;
            this.jasperapertura.parametros.ctr = ctransaccion;
            this.jasperapertura.parametros.ctransacionope = this.tran;
            this.jasperapertura.parametros.cusuarioope = this.mfiltros.cusuario;
        } else if (this.tran == 650 || this.tran == 660) {
            if (this.mfiltros.cusuario == null) {
                super.mostrarMensajeError('SELECCIONE EL USUARIO PARA PODER GENERAR EL REPORTE');
                return;
            }
            ctransaccion.push(119);
            this.jasperapertura.parametros.cusuarioope = this.mfiltros.cusuario;
            this.jasperapertura.parametros.ctransacionope = 1;
            this.jasperapertura.parametros.ctr = ctransaccion;
        } else if (this.tran == 651 || this.tran == 661) {
            if (this.mfiltros.cusuario == null) {
                super.mostrarMensajeError('SELECCIONE EL USUARIO PARA PODER GENERAR EL REPORTE');
                return;
            }
            this.jasperapertura.nombreArchivo = 'REPORTE-INCREMENTO-EFECTIVO';
            ctransaccion.push(113);
            ctransaccion.push(115);
            this.jasperapertura.parametros.cusuarioope = this.mfiltros.cusuario;
            this.jasperapertura.parametros.detallleincrementodisminucion = 1;
            this.jasperapertura.parametros.ctr = ctransaccion;
            this.jasperapertura.parametros.ctransacionope = this.tran;
        }
        else if (this.tran == 652 || this.tran == 662) {
            if (this.mfiltros.cusuario == null) {
                super.mostrarMensajeError('SELECCIONE EL USUARIO PARA PODER GENERAR EL REPORTE');
                return;
            }
            this.jasperapertura.nombreArchivo = 'REPORTE-DISMINUCION-EFECTIVO';
            ctransaccion.push(112);
            ctransaccion.push(117);
            this.jasperapertura.parametros.cusuarioope = this.mfiltros.cusuario;
            this.jasperapertura.parametros.detallleincrementodisminucion = 2;
            this.jasperapertura.parametros.ctr = ctransaccion;
            this.jasperapertura.parametros.ctransacionope = this.tran;
        }

        this.jasperapertura.generaReporteCoreObservable().subscribe({
            next: (data) => {
                if (this.consumirS3 && this.jasperapertura.formatoexportar === "pdf") {
                    this.subirDocumentoS3();
                }
            },
            error: (error) => {
            },
            complete: () => {
            }
        });
    }

    private subirDocumentoS3(): void {
        const fechaSeleccionadaInteger = this.fechaToInteger(this.mfiltros.ffin);
        // const idRelacion = this.appService.dtoServicios.mradicacion.cusuario + "-" + fechaSeleccionadaInteger;
        this.generarIdRelacion(fechaSeleccionadaInteger);
        this.componentedocs.valoridrelacionado = this.idRelacion;
        this.rqMantenimiento.mdatos.bytesPdf = this.jasperapertura.bytesPdf;
        this.esCargaDeArchivo = true;
        this.rqMantenimiento.esCargaDeArchivo = this.esCargaDeArchivo;
        super.grabar();
    }

    private llenarInformacionComponenteDocs(fechaBuscar: number): void {
        this.idRelacion = "";
        this.componentedocs = this.docsportransaccion;
        this.componentedocs.cmodulodocs = this.mod;
        this.componentedocs.ctransacciondocs = this.tran;
        this.generarIdRelacion(fechaBuscar);
        // const idRelacion = this.appService.dtoServicios.mradicacion.cusuario + "-" + fechaBuscar;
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

    public moveDate(fechaFin: Date): void {
        if (this.tran === 641) {
            if (this.estaVacio(this.mfiltros.cusuario)) {
                return;
            }
        }
        this.consultarDocumentosS3(fechaFin);
    }

    private consultarDocumentosS3(fechaFin: Date): void {
        if (this.tran === 641) {
            if (this.estaVacio(this.mfiltros.cusuario)) {
                this.esDocumentoS3 = false;
                return;
            }
        }
        if (!this.consumirS3) {
            return;
        }
        const fbuscar = this.fechaToInteger(fechaFin);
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

    private obtenerTransaccionActual(): void {
        if (this.tran === 620 || this.tran === 621 || this.tran === 641 || this.tran === 622 || this.tran === 642) {
            this.consumirS3 = true;
            this.ocultarfinicio = true;
            this.firmar = true;
        }
    }

    private setearFechaFin(): void {
        if (this.tran === 620 || this.tran === 621 || this.tran === 641 || this.tran === 622 || this.tran === 642) {
            this.jasperapertura.parametros.finicio = this.fechaToInteger(this.mfiltros.ffin);
            this.jasperapertura.parametros.firmar = this.firmar;
        }
    }

    public generarIdRelacion(fechaBuscar: number): void {
        let cusuario = "";
        let id = "";
        if (this.tran === 641 || this.tran === 642) {
            if (!this.estaVacio(this.mfiltros.cusuario)) {
                cusuario = this.mfiltros.cusuario;
            }
        } else {
            cusuario = this.appService.dtoServicios.mradicacion.cusuario
        }
        id = cusuario + "-" + this.appService.dtoServicios.mradicacion.csucursal + "-" + fechaBuscar;
        this.idRelacion = id;
    }
}
