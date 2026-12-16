import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { DocsTransaccionComponent } from '@cima/modulos/documentos/util/docstransaccion/componentes/docsTransaccion.component';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '../../../../../util/componentes/jasper/jasper.module';
import { DocsTransaccionModule } from "../../../../documentos/util/docstransaccion/docsTransaccion.module";

@Component({
    selector: 'app-cierre-boveda',
    templateUrl: 'cierreboveda.html',
    standalone: true,
    imports: [SharedModule, JasperModule, DocsTransaccionModule]
})
export class CierreBovedaComponent extends BaseComponent implements OnInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovUsuariosComponent, { static: false })
    private lovusuarios: LovUsuariosComponent;

    @ViewChild('cierreboveda', { static: false })
    public jasperboveda: JasperComponent;

    @ViewChild(DocsTransaccionComponent, { static: true })
    docsportransaccion: DocsTransaccionComponent;

    public lnivel: SelectItem[] = [{ label: '...', value: null }];
    public idRelacionadoSeleccionado: string = '';
    public esDocumentoS3 = false;
    public consumirS3 = false;
    public esConsulta = false;
    public esCargaDeArchivo = false;
    public idRelacion = "";
    public permiteImprimirReporte: boolean = false;
    public fechacontableactual: boolean = true;
    public cierrecaja: boolean = true;
    public mensajeerror: string = "";
    public lusuarios: string[] = [];
    public lcpersonas: string[] = [];
    public fparticion: number;
    public nombreGestorOp: string = "";
    public nombreRolGestor: string = "";
    public nombreAsistenteOp: string = "";
    public nombreRolAsistente: string = "";
    public fechatrabajoactual: Date;

    public lventanilla: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'REPORTEAPERTURA', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.obtenerTransaccionActual();
        this.obtenerFechaTrabajo();
    }

    ngAfterViewInit() {
        this.consultarDocumentosS3(this.mfiltros.ffin);

        if (this.tran === 1021) {
            this.consultarCatalogos();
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

    public descargarReporte(): void {
        if (!this.permiteImprimirReporte) {
            this.mostrarMensajeError(this.mensajeerror);
            return;
        }

        if (!this.fechacontableactual) {
            this.mostrarMensajeError("LA FECHA DE TRABAJO SELECCIONADO NO ES LA ACTUAL.");
            return;
        }

        if (!this.cierrecaja) {
            this.mostrarMensajeError("NO EXISTE CAJAS APERTURADAS.");
            return;
        }
        this.jasperboveda.nombreReporteJasper = '4/cierre_boveda_general.jasper';
        this.jasperboveda.nombreArchivo = 'REPORTE-CIERRE-BOVEDA';
        // Agregar parametros
        this.jasperboveda.parametros.ftrabajo = this.fechaToInteger(this.mfiltros.ffin);
        this.jasperboveda.parametros.cusuarioorigen = this.appService.dtoServicios.mradicacion.cusuario;
        this.jasperboveda.parametros.factual = this.fechaToInteger(this.fechaactual);
        this.jasperboveda.parametros.fparticion = this.fparticion;
        this.jasperboveda.parametros.cusuariosdestinos = this.lusuarios;
        this.jasperboveda.parametros.cmoneda = 'USD';
        this.jasperboveda.parametros.nombreAsistenteOp = this.appService.dtoServicios.mradicacion['np'];
        this.jasperboveda.parametros.cpersonaasistop = this.appService.dtoServicios.mradicacion['cp'];
        //subreporte cheques
        this.jasperboveda.parametros.csucursalope = this.appService.dtoServicios.mradicacion.csucursal;
        this.jasperboveda.parametros.cagenciaope = this.appService.dtoServicios.mradicacion.cagencia;
        this.jasperboveda.parametros.cpersonasdestinos = this.lcpersonas;
        this.jasperboveda.parametros.fechini = this.fechaToInteger(this.mfiltros.ffin);
        this.jasperboveda.parametros.fechfin = this.fechaToInteger(this.mfiltros.ffin);

        if (this.tran === 1021) {
            this.jasperboveda.parametros.cventanilla = this.mcampos.cventanillaextension;
        }

        const ctransaccion = [];
        this.jasperboveda.generaReporteCoreObservable().subscribe({
            next: (data) => {
                if (this.consumirS3 && this.jasperboveda.formatoexportar === "pdf") {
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
        this.generarIdRelacion(fechaSeleccionadaInteger);
        this.componentedocs.valoridrelacionado = this.idRelacion;
        this.rqMantenimiento.mdatos.bytesPdf = this.jasperboveda.bytesPdf;
        this.esCargaDeArchivo = true;
        this.rqMantenimiento.esCargaDeArchivo = this.esCargaDeArchivo;
        super.grabar();
    }

    private llenarInformacionComponenteDocs(fechaBuscar: number): void {
        this.idRelacion = "";
        this.componentedocs = this.docsportransaccion;
        this.componentedocs.cmodulodocs = 4;
        this.componentedocs.ctransacciondocs = 1021;
        this.generarIdRelacion(fechaBuscar);
        this.componentedocs.valoridrelacionado = this.idRelacion;
    }

    private verificarExistenciaS3(): void {
        if (!this.estaVacio(this.componentedocs.registro.idrelacionado)) {//subido al S3
            this.esDocumentoS3 = true;
            this.componentedocs.esRequerido = false;
        } else { //no esta subido al S3
            if (this.esConsulta) {
                this.esDocumentoS3 = false;
            } else {
                this.esDocumentoS3 = false;
                this.consultarValidacionCajeros();
            }

        }
    }

    public moveDate(fechaFin: Date): void {
        if ((this.tran === 1021) && this.estaVacio(this.mcampos.cventanillaextension)) {
            this.mostrarMensajeError("SELECCIONE UNA VENTANILLA.");
            return;
        }

        this.consultarDocumentosS3(fechaFin);
    }

    private consultarDocumentosS3(fechaFin: Date): void {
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
        if (this.tran === 1021 || this.tran === 1023) {
            this.consumirS3 = true;
        }

        if (this.tran === 1023) {
            this.esConsulta = true;
        }

    }

    public generarIdRelacion(fechaBuscar: number): void {
        let cusuario = "";
        let id = "";
        cusuario = this.appService.dtoServicios.mradicacion.cusuario
        id = cusuario + "-" + fechaBuscar;
        this.idRelacion = id;
    }

    consultarValidacionCajeros() {
        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = 'VALIDACION-CAJAS-BOVEDA';
        rqConsulta.filtroftrabajo = this.fechaToInteger(this.mfiltros.ffin);
        rqConsulta.filtrocusuarioorigen = this.appService.dtoServicios.mradicacion.cusuario;
        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe(
                resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        this.permiteImprimirReporte = false;
                        this.fechacontableactual = false;
                        this.cierrecaja = false;
                        this.mensajeerror = resp.msgusu;
                        return;
                    }
                    this.fechacontableactual = resp.fechacontableactual;
                    this.cierrecaja = resp.cierrecaja;
                    this.permiteImprimirReporte = true;
                    this.lusuarios = resp.lusuarios;
                    this.lcpersonas = resp.lcpersonas;
                    this.fparticion = resp.fparticion;
                    this.nombreGestorOp = resp.nombreGestorOp;
                    this.nombreRolGestor = resp.nombreRolGestor;
                    this.nombreAsistenteOp = resp.nombreAsistenteOp;
                    this.nombreRolAsistente = resp.nombreRolAsistente;
                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });
    }

    obtenerFechaTrabajo() {
        this.fechatrabajoactual = this.integerToDate(Number(this.appService.dtoServicios.mradicacion.ftrabajo));
        if (this.esConsulta) {
            this.mfiltros.ffin = this.fechaactual;
        } else {
            this.mfiltros.ffin = this.fechatrabajoactual;
        }
    }


    consultarCatalogos(): void {
        this.encerarConsultaCatalogos();

        const filtros = {
            pk_csucursal: this.appService.dtoServicios.mradicacion.csucursal,
            pk_cagencia: this.appService.dtoServicios.mradicacion.cagencia,
            pk_ccompania: this.appService.dtoServicios.mradicacion.ccompania,
            pk_cventanillaextension: this.appService.dtoServicios.mradicacion['cvent']
        }
        const consultaVentanilla = super.crearConsulta("TgenVentanillaExtension", "Y", "t.nombre", {}, {}, filtros);
        consultaVentanilla.cantidad = 1000;
        this.addConsultaCatalogos("VENTANILLA", consultaVentanilla, this.lventanilla, super.llenaListaCatalogo, 'pk.cventanillaextension', this.componentehijo, null, 'nombre');

        this.ejecutarConsultaCatalogos();
        super.consultar();
    }
}
