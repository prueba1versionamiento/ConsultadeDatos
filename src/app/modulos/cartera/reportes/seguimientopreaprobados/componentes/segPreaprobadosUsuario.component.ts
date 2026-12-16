import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-seg-preaprobados-usuario',
    templateUrl: 'segPreaprobadosUsuario.html',
    standalone: true,
    imports: [SharedModule, JasperModule],
})
export class SegPreaprobadosUsuarioComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(JasperComponent, { static: false })
    public preaprobado: JasperComponent;

    public lsucursales: SelectItem[] = [{ label: '...', value: null }];
    public lagenciastotal: SelectItem[] = [{ label: '...', value: null }];
    public lagencias: SelectItem[] = [{ label: '...', value: null }];
    public lestado: SelectItem[] = [{ label: '...', value: null }];

    isAsesorCredito: boolean = false;
    isRespAgencia: boolean = false;
    isJefe: boolean = false;
    todasLasSucursales = true;
    mostrarSucursal: boolean = false;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TcarPreAprobados', 'CREDITOSPREAPROBADOS', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();
        this.fijarEstadoPreaprobados();
    }

    ngAfterViewInit() {
        if (this.appService.crol === "57") {
            this.isAsesorCredito = true;
            this.mostrarSucursal = false;
        }
        if (this.appService.crol === "58") {
            this.isRespAgencia = true;
            this.mostrarSucursal = false;
        }
        if (this.appService.crol === "2" || this.appService.crol === "12") {
            this.isJefe = true;
            this.mostrarSucursal = true;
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
        if (resp.cod === 'OK') {

        }
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        super.grabar();
    }

    public postCommit(resp: any) {
        if (resp.cod === 'OK') {
            const bytes = resp.reportebyte;
            if (this.rqMantenimiento.mdatos.parametros.formatoexportar === 'pdf') {
                this.preaprobado.bytesPdf = bytes;
                this.preaprobado.mostrarDialogoGenerico = true;
            } else {
                this.preaprobado.descargarBytes(bytes);
            }
        }
    }

    consultarCatalogos(): void {
        this.encerarConsultaCatalogos();

        const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
        consultaSucursal.cantidad = 50;
        this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

        const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
        consultaAgencia.cantidad = 500;
        this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagenciastotal, this.llenarAgenciasTodas, null, this.componentehijo);

        super.ejecutarConsultaCatalogos();
    }

    public llenarAgenciasTodas(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
        componente.lagenciastotal = pListaResp;
        componente.consultar();
    }

    public actualizarTodasSucursales() {
        this.mcampos.sucinicio = null;
        this.mcampos.ageinicio = null;
    }

    fijarListaAgencias(csucursal: any) {
        this.todasLasSucursales = false;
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

    descargarReporte(): void {
        this.preaprobado.nombreReporteJasper = '7/seguimientocreditospreaprobados.jasper';
        this.preaprobado.nombreArchivo = 'SEGUIMIENTO_CREDITOS_PREAPROBADOS';
        this.preaprobado.parametros.fdesde = super.fechaToInteger(this.mcampos.fdesde);
        this.preaprobado.parametros.fhasta = super.fechaToInteger(this.mcampos.fhasta);
        if (this.isAsesorCredito) {
            this.preaprobado.parametros.isasesorcredito = true;
            this.preaprobado.parametros.cusuarioejecutivo = this.appService.dtoServicios.mradicacion['cu'];
        } else if (this.isRespAgencia) {
            this.preaprobado.parametros.isrespagencia = true;
            this.preaprobado.parametros.codsucursal = this.appService.dtoServicios.mradicacion['cs'];
        } else {
            this.preaprobado.parametros.isjefe = true;
            if (this.todasLasSucursales) {
                this.preaprobado.parametros.codsucursal = 0;
            } else {
                this.preaprobado.parametros.codsucursal = this.mcampos.sucinicio;
            }
        }
        this.preaprobado.parametros.cestatus = this.mcampos.estado === undefined ? '0' : this.mcampos.estado;
        this.preaprobado.agregarparametrosgenerales();
        this.preaprobado.agregarParametrosCore();
        this.rqMantenimiento.mdatos.parametros = this.preaprobado.parametros;
        this.grabar();
    }

    fijarEstadoPreaprobados() {
        this.lestado = [
            { label: 'TODOS', value: '0' },
            { label: 'INGRESADO', value: 'ING' },
            { label: 'EN PROCESO', value: 'PRO' },
            { label: 'FINALIZADO', value: 'FIN' },
        ];
    }

}
