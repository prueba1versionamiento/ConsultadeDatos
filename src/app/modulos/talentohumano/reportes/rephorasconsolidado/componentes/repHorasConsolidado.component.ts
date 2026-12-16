import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';


@Component({
    selector: 'app-horas-consolidado',
    templateUrl: 'repHorasConsolidado.html',
    standalone: true,
    imports: [SharedModule, JasperModule],
})
export class RepHorasConsolidadoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(JasperComponent, { static: false })
    public jasper: JasperComponent;

    @ViewChild('atrasosconsolidados', { static: false })
    public atrasosconsolidados: JasperComponent;

    @ViewChild('asistenciasabdom', { static: false })
    public asistenciasabdom: JasperComponent;

    @ViewChild('atrasosxfecha', { static: false })
    public atrasosxfecha: JasperComponent;

    public lsucursales: SelectItem[] = [{ label: '...', value: null }];
    public lsucursales2: SelectItem[] = [];
    public lSucursalesOriginal: SelectItem[] = [];
    public lSucursales2Original: SelectItem[] = [];
    public lagenciastotal: any = [];
    public lagencias: SelectItem[] = [{ label: '...', value: null }];
    public todasLasSucursales = true;


    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'HPORASCONSOLIDADO', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();
        this.mfiltros.finicio = this.fechaactual;
        this.mfiltros.ffin = this.fechaactual;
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
        this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, this.llenaListaCatalogo, 'pk.csucursal', null, false);

        const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
        consultaAgencia.cantidad = 500;
        this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagenciastotal, this.llenarAgenciasTodas, null, this.componentehijo);

        super.consultar();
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
                return;
            }
        });
    }
    fijarListaAgencias(csucursal: any) {

        this.lagencias = [];
        this.mcampos.ageinicio = 1;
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

    hasta(): void {

        while (this.lsucursales2.length > 0) {
            this.lsucursales2.pop();
        }

        this.lsucursales.forEach((a, i) => {
            if (Number(a.value) >= Number(this.mcampos.sucinicio)) {
                this.lsucursales2.push({ label: a.label, value: a.value });
            }
        });

    }

    public descargarReporteSabDom(): void {
        this.asistenciasabdom.encerar();
        this.asistenciasabdom.nombreReporteJasper = '14/asistenciasabadodomingofuncionario.jasper';
        this.asistenciasabdom.nombreArchivo = 'REPORTE ASISTENCIA SABADO DOMINGO';
        this.asistenciasabdom.parametros.esBI = false;

        // Agregar parametros
        this.asistenciasabdom.parametros.fdesde = this.fechaToInteger(this.mfiltros.finicio);
        this.asistenciasabdom.parametros.fhasta = this.fechaToInteger(this.mfiltros.ffin);
        if (this.todasLasSucursales) {
            this.asistenciasabdom.parametros.sucursalempleado = 0;
            this.asistenciasabdom.parametros.agenciaempleado = 0;
        } else {
            this.asistenciasabdom.parametros.sucursalempleado = this.mcampos.sucinicio;
            this.asistenciasabdom.parametros.agenciaempleado = this.mcampos.ageinicio;
        }
        if (this.mcampos.usuariozima !== undefined && this.mcampos.usuariozima !== null && !this.estaVacio(this.mcampos.usuariozima)) {
            this.asistenciasabdom.parametros.cusuarioempleado = this.mcampos.usuariozima;
        } else {
            this.asistenciasabdom.parametros.cusuarioempleado = '0';
        }
        if (this.mcampos.identificacion !== undefined && this.mcampos.identificacion !== null && !this.estaVacio(this.mcampos.identificacion)) {
            this.asistenciasabdom.parametros.identificacionempleado = this.mcampos.identificacion;
        } else {
            this.asistenciasabdom.parametros.identificacionempleado = '0';
        }
        this.asistenciasabdom.generaReporteCore();
    }

    public descargarReporteAtrasoConsolidado(): void {
        this.atrasosconsolidados.encerar();
        this.atrasosconsolidados.nombreReporteJasper = '14/consolidadoatrasosfuncionarios.jasper';
        this.atrasosconsolidados.nombreArchivo = 'REPORTE CONSOLIDADO DE ATRASO';

        // Agregar parametros
        this.atrasosconsolidados.parametros.anio = this.mcampos.anio;
        this.atrasosconsolidados.parametros.mes = this.mcampos.mes < 10 ? '0' + Number(this.mcampos.mes) : this.mcampos.mes;
        this.atrasosconsolidados.parametros.esBI = false;

        if (this.todasLasSucursales) {
            this.atrasosconsolidados.parametros.csucursalope = 0;
            this.atrasosconsolidados.parametros.cagenciaope = 0;
        } else {
            this.atrasosconsolidados.parametros.csucursalope = this.mcampos.sucinicio;
            this.atrasosconsolidados.parametros.cagenciaope = this.mcampos.ageinicio;
        }
        this.atrasosconsolidados.generaReporteCore();
    }

    public descargarReporteAtrasoXFechas(): void {
        this.atrasosxfecha.encerar();
        this.atrasosxfecha.nombreReporteJasper = '14/listaatrasosfechasfuncionarios.jasper';
        this.atrasosxfecha.nombreArchivo = 'REPORTE ATRASOS POR FECHAS';

        // Agregar parametros
        this.atrasosxfecha.parametros.anio = this.mcampos.anio;
        this.atrasosxfecha.parametros.mes = this.mcampos.mes < 10 ? '0' + Number(this.mcampos.mes) : this.mcampos.mes;
        this.atrasosxfecha.parametros.esBI = false;

        if (this.todasLasSucursales) {
            this.atrasosxfecha.parametros.csucursalope = 0;
            this.atrasosxfecha.parametros.cagenciaope = 0;
        } else {
            this.atrasosxfecha.parametros.csucursalope = this.mcampos.sucinicio;
            this.atrasosxfecha.parametros.cagenciaope = this.mcampos.ageinicio;
        }

        this.atrasosxfecha.generaReporteCore();
    }

}
