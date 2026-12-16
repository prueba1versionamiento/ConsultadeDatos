import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { AfterViewInit } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '../../../../../util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-estado-solicitud-tarejta',
    templateUrl: 'estadoSolicitudTarjeta.html',
    standalone: true,
    imports: [SharedModule, JasperModule],
})
export class EstadoSolicitudTarjetaComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(JasperComponent, { static: false })
    public jasper: JasperComponent;

    public lsucursales: SelectItem[] = [{ label: '...', value: null }];
    public lSucursalesOriginal: SelectItem[] = [];
    public lagenciastotal: any = [];
    public lagencias: SelectItem[] = [{ label: '...', value: null }];
    public todasLasSucursales = true;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TTCRSOLICITUD', 'ESTADOSOLICITUDTARJETAS', false, false);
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

    public descargarReporte(): void {
        this.jasper.nombreReporteJasper = '37/tarjetasautorizadasnegadas.jasper';
        this.jasper.nombreArchivo = 'SOLICITUDES_TARJETAS_DE_CREDITO';
        // Agregar parametros
        this.jasper.parametros.csucursalope = 0;
        this.jasper.parametros.cagenciaope = 0;
        this.jasper.parametros.nsucursalope = 'TODAS';
        if (!this.todasLasSucursales && !this.estaVacio(this.mcampos.sucinicio) && !this.estaVacio(this.mcampos.ageinicio)) {
            this.jasper.parametros.csucursalope = this.mcampos.sucinicio;
            this.jasper.parametros.cagenciaope = this.mcampos.ageinicio;
            this.jasper.parametros.nsucursalope = this.obtenerNombresucursal(this.jasper.parametros.csucursalope);
        }
        this.jasper.parametros.fdesde = this.fechaToInteger(this.mfiltros.finicio);
        this.jasper.parametros.fhasta = this.fechaToInteger(this.mfiltros.ffin);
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
}
