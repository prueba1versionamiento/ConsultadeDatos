import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';



@Component({
    selector: 'app-mantenimiento-usuarios',
    templateUrl: 'mantenimientoUsuarios.html',
    standalone: true,
    imports: [SharedModule, JasperModule]
})
export class MantenimientoUsuariosComponent extends BaseComponent implements OnInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovUsuariosComponent, { static: false })
    private lovusuarios: LovUsuariosComponent;

    @ViewChild('usuarioszima', { static: false })
    public jasper: JasperComponent;

    public lnivel: SelectItem[] = [{ label: '...', value: null }];

    public lsucursales: SelectItem[] = [{ label: '...', value: null }];
    public lagenciastotal: SelectItem[] = [{ label: '...', value: null }];
    public lagencias: SelectItem[] = [{ label: '...', value: null }];
    public lReportesUsuarios: SelectItem[] = [{ label: '...', value: null }];

    public todasLasSucursales = true;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'USUARIOSZIMA', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);

        this.mfiltros.finicio = this.fechaactual;
        this.mfiltros.ffin = this.fechaactual;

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

    validaFiltrosConsulta(): boolean {
        return true;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
    }

    consultarCatalogos(): void {
        this.encerarConsultaCatalogos();

        const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
        consultaSucursal.cantidad = 50;
        this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

        const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
        consultaAgencia.cantidad = 500;
        this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagenciastotal, this.llenarAgenciasTodas, null, this.componentehijo);

        const mfiltrosReportesManUsuario: any = { 'pk_ccatalogo': 9433 };
        const consultaReportesManUsuario = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', mfiltrosReportesManUsuario, {});
        consultaReportesManUsuario.cantidad = 50;
        this.addConsultaCatalogos('TIPOREPORTE', consultaReportesManUsuario, this.lReportesUsuarios, super.llenaListaCatalogo, 'pk.cdetalle');

        this.ejecutarConsultaCatalogos();
    }
    public llenarAgenciasTodas(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
        componente.lagenciastotal = pListaResp;
        componente.consultar();
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
    }

    public postCommit(resp: any) {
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
        this.consultar();
    }

    public descargarReporte(): void {
        if (this.estaVacio(this.mcampos.tiporeporte) && this.mcampos.tiporeporte == null) {
            this.mostrarMensajeError("SELECCIONE EL TIPO DE REPORTE");
            return;
        }
        let nombreArchivo = "";
        let nombreReporteJasper = "";

        if (this.mcampos.tiporeporte === "C") {
            nombreReporteJasper = '2/usuariosmantenimientocambios.jasper';
            nombreArchivo = 'REPORTE-CAMBIOS-TEMPORAL-BACKUPS';
        }

        if (this.mcampos.tiporeporte === "T") {
            nombreReporteJasper = '2/usuariosmantenimientorolestemp.jasper';
            nombreArchivo = 'REPORTE-ROLES-TEMPORALES';
        }
        this.jasper.nombreReporteJasper = nombreReporteJasper;
        this.jasper.nombreArchivo = nombreArchivo;

        if (!this.todasLasSucursales) {

            if (this.mcampos.sucinicio != undefined && this.mcampos.sucinicio != null) {
                this.jasper.parametros.csucursalope = this.mcampos.sucinicio;
                this.jasper.parametros.nsucursalope = this.obtenerNombresucursal(this.jasper.parametros.csucursalope);

            } else {
                this.jasper.parametros.csucursalope = 0;
            }
            if (this.mcampos.ageinicio != undefined && this.mcampos.ageinicio != null) {
                this.jasper.parametros.cagenciaope = this.mcampos.ageinicio;
                this.jasper.parametros.nagencia = this.obtenerNombresAgencia(this.jasper.parametros.cagenciaope);
            } else {
                this.jasper.parametros.cagenciaope = 0;
            }
        }
        else {
            if (this.mcampos.sucinicio != undefined && this.mcampos.sucinicio != null) {
                this.jasper.parametros.csucursalope = this.mcampos.sucinicio;
                this.jasper.parametros.nsucursalope = this.obtenerNombresucursal(this.mcampos.sucinicio);
            }
            else {
                this.jasper.parametros.csucursalope = 0;
            }
            if (this.mcampos.ageinicio != undefined && this.mcampos.ageinicio != null) {
                this.jasper.parametros.cagenciaope = this.mcampos.ageinicio;
                this.jasper.parametros.nagencia = this.obtenerNombresAgencia(this.mcampos.ageinicio);
            } else {
                this.jasper.parametros.cagenciaope = 0
            }
        }
        this.jasper.parametros.finicio = this.fechaToString(this.mcampos.finicio);
        this.jasper.parametros.ffin = this.fechaToString(this.mcampos.ffin);
        this.jasper.generaReporteCore();
    }

    private obtenerNombresucursal(csucursal: number): string {
        let nombresucursal = "";
        this.lsucursales.forEach(sucursal => {
            if (sucursal.value == csucursal) {
                nombresucursal = sucursal.label;
            }
        });
        return nombresucursal;
    }

    private obtenerNombresAgencia(cagenciaope: number): string {
        let nombreagencia = "";
        this.lagencias.forEach(agencia => {
            if (agencia.value == cagenciaope) {
                nombreagencia = agencia.label;
            }
        });
        return nombreagencia;

    }

    actualizarTodasSucursales() {
        this.mcampos.sucinicio = null;
        this.mcampos.ageinicio = null;
    }

    capturaReporteUsuarios($event: any) {

    }

}
