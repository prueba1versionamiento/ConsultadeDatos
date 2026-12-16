import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { LovNominaComponent } from '../../../lov/nomina/componentes/lov.nomina.component';
import { JasperComponent } from '../../../../../util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-reporte-devengo',
    templateUrl: 'repdevengo.html',
    standalone: true,
    imports: [SharedModule, LovNominaComponent, JasperModule],
})
export class ReporteDevengoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('lovnomina', { static: false })
    private lovNomina: LovNominaComponent;

    @ViewChild('devengosuc', { static: false })
    public devengosuc: JasperComponent;

    public ltiponomina: SelectItem[] = [{ label: '...', value: null }];

    public lmes: SelectItem[] = [{ label: '...', value: null }];

    public lsucursales: SelectItem[] = [{ label: '...', value: null }];

    public sucursalTodos = false;

    public titleLabel: string = '';

    constructor(router: Router, appService: AppService, public route: ActivatedRoute) {
        super(router, appService, 'ABSTRACT', 'NOMINA', true, true);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init();
        this.consultarCatalogos();
        if (this.tran === 58) {
            this.titleLabel = "Reporte por sucursal"
        }
        if (this.tran === 57) {
            this.sucursalTodos = true; // para que se habilite el reporte de nomina por sucursal
            this.titleLabel = "Reporte devengo general"
        }
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        super.crearNuevo();
    }

    actualizar() {
        super.actualizar();
    }

    eliminar() {
        super.eliminar();
    }

    cancelar() {
        super.cancelar();
    }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
    }

    // Inicia CONSULTA *********************
    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta() {
        this.fijarFiltrosConsulta();
    }


    public fijarFiltrosConsulta() {

    }

    validaFiltrosConsulta(): boolean {
        return true;
    }

    habilitarEdicion() {
        return super.habilitarEdicion();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        super.grabar();
    }

    public crearDtoMantenimiento() {
        // No existe para el padre
    }

    validaGrabar() {
        return true;
    }

    public postCommit(resp: any) {
        if (resp.cod != 'OK') {
            return;
        }

    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const consultaMes = super.crearConsulta('TthuMes', 'Y', 't.pk', {}, {});
        consultaMes.cantidad = 20;
        this.addConsultaCatalogos('MES', consultaMes, this.lmes, super.llenaListaCatalogo, 'pk');

        const consultaTipoNomina = super.crearConsulta('TthuTipoNomina', 'Y', 't.nombre', {}, {});
        consultaTipoNomina.cantidad = 20;
        this.addConsultaCatalogos('TIPONOMINA', consultaTipoNomina, this.ltiponomina, super.llenaListaCatalogo, 'pk');

        const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
        consultaSucursal.cantidad = 100;
        this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

        this.ejecutarConsultaCatalogos();
    }

    mostrarLovNomina(): void {
        // this.lovNomina.mfiltrosigual.cerrada = true;
        // this.lovNomina.mfiltrosigual.pagada = true;
        this.lovNomina.consultar();
        this.lovNomina.showDialog();
    }

    fijarLovNominaSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.anionomina = reg.registro.pk.anio;
            this.mcampos.mesnomina = reg.registro.pk.cmes;
            this.mcampos.ctiponomina = reg.registro.pk.ctiponomina;
            this.mcampos.cerrada = reg.registro.cerrada;
            this.mcampos.pagada = reg.registro.pagada;
            this.mcampos.descripcion = reg.registro.descripcion;
            this.mcampos.nmes = reg.registro.mdatos.nmes;
        }
    }

    descargarReportePorSucursal(): void {
        if (this.estaVacio(this.mcampos.anionomina)) {
            return this.mostrarMensajeInfo("SELECCIONAR PERIODO DE NOMINA");
        }
        this.devengosuc.nombreReporteJasper = '14/devengos.jasper';
        this.devengosuc.nombreArchivo = 'REPORTE DEVENGOS ' + this.mcampos.nmes;
        this.devengosuc.parametros.anio = this.mcampos.anionomina;
        this.devengosuc.parametros.cmes = this.mcampos.mesnomina;
        this.devengosuc.parametros.ctiponomina = this.mcampos.ctiponomina;
        this.devengosuc.parametros.nmes = this.mcampos.nmes;

        if (this.sucursalTodos === true) {
            this.devengosuc.parametros.csucursalselect = null;
        } else {
            if (this.estaVacio(this.mcampos.csucursalselect)) {
                return this.mostrarMensajeInfo("SELECCIONAR SUCURSAL");
            }
            this.devengosuc.parametros.csucursalselect = this.mcampos.csucursalselect;
        }

        this.devengosuc.generaReporteCore();
    }


}
