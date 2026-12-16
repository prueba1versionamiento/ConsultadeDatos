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
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { DocsTransaccionModule } from '@cima/modulos/documentos/util/docstransaccion/docsTransaccion.module';

@Component({
    selector: 'app-deshabilitaLibreta',
    templateUrl: 'deshabilitaLibreta.html',
    standalone: true,
    imports: [SharedModule, JasperModule, LovUsuariosComponent, DocsTransaccionModule]
})
export class DeshabilitaLibretaComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovUsuariosComponent, { static: false })
    private lovusuarios: LovUsuariosComponent;

    @ViewChild('deshabilitaLibretaUsuario', { static: false })
    public jasperdeshabilita: JasperComponent;

    @ViewChild(DocsTransaccionComponent, { static: true })
    docsportransaccion: DocsTransaccionComponent;

    public lnivel: SelectItem[] = [{ label: '...', value: null }];

    public lsucursales: SelectItem[] = [{ label: '...', value: null }];

    public idRelacionadoSeleccionado: string = '';

    public esDocumentoS3 = false;

    public consumirS3 = false;

    public ocultarfinicio = false;

    public esCargaDeArchivo = false;

    public idRelacion = "";

    public firmar: boolean = false;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'REPORTE_DESHABILITA_LIBRETA', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.mfiltros.finicio = this.fechaactual;
        this.mfiltros.ffin = this.fechaactual;
        this.consultarCatalogos();
    }

    ngAfterViewInit() {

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


    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.pk.csucursal', {}, {});
        consultaSucursal.cantidad = 1000;
        this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

        this.ejecutarConsultaCatalogos();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
    }

    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
    }

    private obtenerNombreSucursal(csucursal: string): string {
        let nombresucursal = "";
        this.lsucursales.forEach(sucursalc => {
            if (sucursalc.value == csucursal) {
                nombresucursal = sucursalc.label;
            }
        });
        return nombresucursal;
    }

    mostrarLovUsuarios(): void {
        if (this.tran == 1205) {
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
    }

    public descargarReporte(): void {


        if (this.tran === 1203) {
            this.jasperdeshabilita.nombreReporteJasper = '5/deshabilitar_libretas_usuario.jasper';
            this.jasperdeshabilita.nombreArchivo = 'REPORTE-DESHABILITA_LIBRETA_USUARIO';

        } else if (this.tran === 1204) {
            this.jasperdeshabilita.nombreReporteJasper = '5/deshabilitar_libretas_sucursal.jasper';
            this.jasperdeshabilita.nombreArchivo = 'REPORTE-DESHABILITA_LIBRETA_SUCURSAL';

        } else if (this.tran === 1205) {
            this.jasperdeshabilita.nombreReporteJasper = '5/deshabilitar_libretas_general.jasper';
            this.jasperdeshabilita.nombreArchivo = 'REPORTE-DESHABILITA_LIBRETA_GENERAL';

        }

        this.jasperdeshabilita.parametros.finicio = this.fechaToInteger(this.mfiltros.finicio);
        this.jasperdeshabilita.parametros.ffin = this.fechaToInteger(this.mfiltros.ffin);
        this.jasperdeshabilita.parametros.nreporte = this.titulo;
        if (this.tran === 1203) {
            this.jasperdeshabilita.parametros.cusuarioope = this.appService.dtoServicios.mradicacion.cusuario;
            this.jasperdeshabilita.parametros.nusuario = this.appService.dtoServicios.mradicacion.np;
        } else if (this.tran === 1204) {
            if (this.mfiltros.cusuario != undefined && this.mfiltros.cusuario != null && !this.estaVacio(this.mfiltros.cusuario)) {
                this.jasperdeshabilita.parametros.cusuarioope = this.mfiltros.cusuario;
            } else {
                this.jasperdeshabilita.parametros.cusuarioope = '0';
            }
            this.jasperdeshabilita.parametros.csucursalcue = this.appService.dtoServicios.mradicacion.csucursal;
            this.jasperdeshabilita.parametros.nsucursal = this.appService.dtoServicios.mradicacion.nsucursal;
        } else if (this.tran === 1205) {
            if (this.mfiltros.cusuario != undefined && this.mfiltros.cusuario != null && !this.estaVacio(this.mfiltros.cusuario)) {
                this.jasperdeshabilita.parametros.cusuarioope = this.mfiltros.cusuario;
            } else {
                this.jasperdeshabilita.parametros.cusuarioope = '0';
            }

            if (!this.estaVacio(this.mcampos.csucursal)) {
                this.jasperdeshabilita.parametros.csucursalcue = this.mcampos.csucursal;
                this.jasperdeshabilita.parametros.nsucursales = this.obtenerNombreSucursal(this.mcampos.csucursal);;
            } else {
                this.jasperdeshabilita.parametros.csucursalcue = 0;
                this.jasperdeshabilita.parametros.nsucursales = 'TODOS';
            }

        }
        // Agregar parametros

        this.jasperdeshabilita.generaReporteCoreObservable().subscribe({
            next: (data) => {
                if (this.consumirS3 && this.jasperdeshabilita.formatoexportar === "pdf") {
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
        this.rqMantenimiento.mdatos.bytesPdf = this.jasperdeshabilita.bytesPdf;
        this.esCargaDeArchivo = true;
        this.rqMantenimiento.esCargaDeArchivo = this.esCargaDeArchivo;
        super.grabar();
    }
    public moveDate(fechaFin: Date): void {
        if (this.tran === 641) {
            if (this.estaVacio(this.mfiltros.cusuario)) {
                return;
            }
        }

    }

    public generarIdRelacion(fechaBuscar: number): void {
        let cusuario = "";
        let id = "";
        id = cusuario + "-" + this.appService.dtoServicios.mradicacion.csucursal + "-" + fechaBuscar;
        this.idRelacion = id;
    }
}
