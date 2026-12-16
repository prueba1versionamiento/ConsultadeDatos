import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-informacion-general-empleados',
    templateUrl: 'repGeneralEmpleados.html',
    standalone: true,
    imports: [SharedModule, JasperModule],
})
export class RepGeneralEmpleadosComponent extends BaseComponent implements OnInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild('funcvinculados', { static: false })
    public jasper: JasperComponent;

    @ViewChild('reportesact', { static: true })
    public reportesact: JasperComponent;

    public lsucursales: SelectItem[] = [{ label: '...', value: null }];
    public lsucursales2: SelectItem[] = [];
    public lSucursales2Original: SelectItem[] = [];
    public lagenciastotal: SelectItem[] = [{ label: '...', value: null }];
    public lagencias: SelectItem[] = [{ label: '...', value: null }];
    public todasLasSucursales = true;
    public estadoVinculacion: boolean = true;


    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'FUNCVINCULADOS', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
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


    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        if (resp.cod == 'OK') {


        }

    }

    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
    }

    public postCommit(resp: any) {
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
    }

    public llenarAgenciasTodas(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
        componente.lagenciastotal = pListaResp;
        componente.consultar();
    }

    // Actualiza sucursal de inicio y fin.
    public actualizarTodasSucursales() {
        this.cambiarTodas();
    }

    cambiarTodas(): void {

        this.lsucursales.forEach((a, i) => {
            if (Number(a.value) === Number(this.mcampos.sucinicio)) {
                this.lsucursales[i].label = 'TODAS';
                this.lsucursales[i].value = '0'
                return;
            }
        });

        while (this.lsucursales2.length > 0) {
            this.lsucursales2.pop();
        }

        this.lSucursales2Original.forEach(a => {
            this.lsucursales2.push({ label: a.label, value: a.value });
        }
        );

        this.lsucursales2.forEach((a, j) => {
            if (Number(a.value) === Number(this.mcampos.sucfin)) {
                this.lsucursales2[j].label = 'TODAS';
                this.lsucursales[j].value = '0'
                return;
            }
        });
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

    public descargarReportePasivos(): void {
        this.jasper.encerar();
        this.jasper.nombreReporteJasper = '14/empleados_general_pasivo.jasper';
        this.jasper.nombreArchivo = 'REPORTE_GENERAL_FUNCIONARIOS_PASIVOS-' + this.fechaToInteger(this.mcampos.fcorte);

        // Agregar parametros

        this.jasper.parametros.fcorte = this.fechaToInteger(this.mcampos.fcorte);
        if (this.mcampos.idfunc != undefined && this.mcampos.idfunc != null && !this.estaVacio(this.mcampos.idfunc)) {
            this.jasper.parametros.identificacion = this.mcampos.idfunc.toString();
        } else {
            this.jasper.parametros.identificacion = '0';
        }
        if (!this.estaVacio(this.mcampos.csucursal)) {
            this.jasper.parametros.csucursalemp = this.mcampos.csucursal;
        } else {
            this.jasper.parametros.csucursalemp = 0;
        }
        this.jasper.parametros.estado = 0;
        this.jasper.generaReporteCore();
    }
    public descargarReporteActivos(): void {
        this.reportesact.nombreReporteJasper = '14/empleados_general_activos.jasper';
        this.reportesact.nombreArchivo = 'REPORTE_GENERAL_FUNCIONARIOS_ACTIVOS-' + this.fechaToInteger(this.mcampos.fcorte);

        // Agregar parametros

        this.reportesact.parametros.fcorte = this.fechaToInteger(this.mcampos.fcorte);
        if (this.mcampos.idfunc != undefined && this.mcampos.idfunc != null && !this.estaVacio(this.mcampos.idfunc)) {
            this.reportesact.parametros.identificacion = this.mcampos.idfunc.toString();
        } else {
            this.reportesact.parametros.identificacion = '0';
        }
        if (!this.estaVacio(this.mcampos.csucursal)) {
            this.reportesact.parametros.csucursalemp = this.mcampos.csucursal;
        } else {
            this.reportesact.parametros.csucursalemp = 0;
        }
        this.reportesact.parametros.estado = 1;
        this.reportesact.generaReporteCore();
    }
}
