import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';

@Component({
    selector: 'app-recuperacion-cartera',
    templateUrl: 'saldosCartera.html',
    standalone: true,
    imports: [SharedModule, JasperModule, LovUsuariosComponent],
})
export class SaldosCarteraComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: false }) formFiltros: NgForm;

    @ViewChild(LovUsuariosComponent, { static: false })
    private lovUsuarios: LovUsuariosComponent;

    @ViewChild('saldoscaragrupado', { static: false })
    public saldoscaragrupado: JasperComponent;

    @ViewChild('saldoscarsinagrupar', { static: false })
    public saldoscarsinagrupar: JasperComponent;

    @ViewChild('saldosmaduracion', { static: false })
    public saldosmaduracion: JasperComponent;

    @ViewChild('carlegal', { static: false })
    public carlegal: JasperComponent;

    @ViewChild('carcastigo', { static: false })
    public carcastigo: JasperComponent;

    @ViewChild('carextrajudicial', { static: false })
    public carextrajudicial: JasperComponent;

    public lsucursales: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'SALDOSCARTERA', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();
    }

    ngAfterViewInit() {
        if (this.tran != 619) {
            this.mcampos.finicio = this.fechaactual;
            this.mcampos.ffin = this.fechaactual;
            this.mcampos.fproceso = this.fechaactual;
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
        // No tiene grabar.
    }

    public postCommit(resp: any) {
        if (this.tran === 608) {
            if (resp.cod === 'OK') {
                this.descargarReporteSaldosMaduracion();
            }
        }
    }

    /**Muestra lov de usuarios */
    mostrarLovUsuarios(): void {
        this.lovUsuarios.showDialog();
    }

    /**Retorno de lov de usuarios. */
    fijarLovUsuariosSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mfiltros.cusuario = reg.registro.mdatos.cusuario;
            this.mfiltros.cpersona = reg.registro.mdatos.cpersona;
            this.mcampos.npersona = reg.registro.mdatos.npersona;
        }
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const consSuc = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
        consSuc.cantidad = 30;
        this.addConsultaCatalogos('SUCURSAL', consSuc, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

        this.ejecutarConsultaCatalogos();
    }

    descargarReporteAgrupado(): void {
        this.saldoscaragrupado.nombreReporteJasper = '7/saldos.jasper';
        this.saldoscaragrupado.nombreArchivo = 'SALDOS-CARTERA';
        this.saldoscaragrupado.parametros.csucursalsaldo = this.mfiltros.csucursal;
        this.saldoscaragrupado.parametros.cusuarioejecutivo = this.mfiltros.cusuario;

        this.saldoscaragrupado.generaReporteCore();
    }

    descargarReporteSinAgrupar(): void {
        this.saldoscarsinagrupar.nombreReporteJasper = '7/saldos_sinagrupar.jasper';
        this.saldoscarsinagrupar.nombreArchivo = 'SALDOS-CARTERA';
        this.saldoscarsinagrupar.parametros.csucursalsaldo = this.mfiltros.csucursal;
        this.saldoscarsinagrupar.parametros.cusuarioejecutivo = this.mfiltros.cusuario;

        this.saldoscarsinagrupar.generaReporteCore();
    }

    reporteSaldosMaduracion() {
        this.ejecutaEstructuraC02();
    }

    ejecutaEstructuraC02() {
        const lestucturas = ['LLENARC02'];
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.rqMantenimiento.CLOTE = 'SALDOSMADURACION';
        this.rqMantenimiento.fejecucion = this.fechaToInteger(this.mcampos.fproceso);
        this.rqMantenimiento.sincrono = true;
        this.rqMantenimiento.cmodulo = 21;
        this.rqMantenimiento.ctransaccion = 25;
        this.rqMantenimiento['lestucturas'] = lestucturas;
        super.grabar();
    }

    descargarReporteSaldosMaduracion(): void {
        this.saldosmaduracion.nombreReporteJasper = '7/saldos_maduracion.jasper';
        this.saldosmaduracion.nombreArchivo = 'SALDOS-MADURACION';
        this.saldosmaduracion.parametros.csucursalsaldo = this.mfiltros.csucursal;
        this.saldosmaduracion.parametros.fprocesosaldo = super.fechaToInteger(this.mcampos.fproceso);

        this.saldosmaduracion.generaReporteCore();
    }

    descargarReporteLegal(): void {
        this.carlegal.nombreReporteJasper = '7/creditosEnLegal.jasper';
        this.carlegal.nombreArchivo = 'CREDITOS-LEGAL';
        this.carlegal.parametros.csucursalcred = this.mfiltros.csucursal;
        this.carlegal.parametros.fproceso = super.fechaToInteger(this.mcampos.fproceso);

        this.carlegal.generaReporteCore();
    }

    descargarReporteCastigo(): void {
        this.carcastigo.nombreReporteJasper = '7/creditosCastigados.jasper';
        this.carcastigo.nombreArchivo = 'CREDITOS-CASTIGADOS';
        this.carcastigo.parametros.csucursalcred = this.mfiltros.csucursal;
        this.carcastigo.parametros.finicio = super.fechaToInteger(this.mcampos.finicio);
        this.carcastigo.parametros.ffin = super.fechaToInteger(this.mcampos.ffin);

        this.carcastigo.generaReporteCore();
    }

    descargarReporteGastosExtrajudiciales(): void {
        this.carextrajudicial.nombreReporteJasper = '7/gastosextrajudiciales.jasper';
        this.carextrajudicial.nombreArchivo = 'GASTOS-EXTRAJUDICIALES';

        this.carextrajudicial.parametros.csucursalcred = this.mfiltros.csucursal;
        this.carextrajudicial.parametros.finicio = super.fechaToInteger(this.mcampos.finicio);
        this.carextrajudicial.parametros.ffin = super.fechaToInteger(this.mcampos.ffin);

        this.carextrajudicial.generaReporteCore();
    }
}
