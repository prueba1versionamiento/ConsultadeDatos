import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
@Component({
    selector: 'app-cons-activofijo-estado-asignado',
    templateUrl: 'activoFijoEstadoAsignado.html',
    standalone: true,
    imports: [SharedModule, JasperModule],
})
export class ActivoFijoEstadoAsignadoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(JasperComponent, { static: false })
    public jasper: JasperComponent;

    public lsucursales: SelectItem[] = [{ label: 'TODOS', value: 0 }];

    //Se deja por defecto los tipos de estado del activo  a funcionarios debido a que en la base no tiene catalogo solo es un booleano.
    // 1, Indica que fue entregado al funcionario, 2 Indica que no fue entregado a un funciuonario
    tipoEstado: any = [
        { label: 'TODOS', value: 0 },
        { label: 'ENTREGADO A FUNCIONARIOS', value: 1 },
        { label: 'NO ENTREGADO A FRUNCIONARIOS', value: 2 }
    ];
    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TacfOperacion', 'ACTIVOSFIJOSESTADOASIGNADO', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
    }

    ngAfterViewInit() {
        this.consultarCatalogos();
    }

    crearNuevo() {

    }

    actualizar() {

    }

    eliminar() {

    }

    cancelar() {
        super.cancelar();
    }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
    }

    consultar() {
        super.consultar();
    }

    public crearDtoConsulta() {
        this.fijarFiltrosConsulta();
    }

    private fijarFiltrosConsulta() {

    }

    validaFiltrosConsulta(): boolean {
        if (this.estaVacio(this.mfiltros.finicio) && this.estaVacio(this.mfiltros.ffin)) {
            this.mostrarMensajeError('FILTROS DE CONSULTA REQUERIDOS');
            return false;
        }
        return true;
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);

    }

    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.crearDtoMantenimiento();
        super.grabar();
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
        consultaSucursal.cantidad = 1000;
        this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

        this.ejecutarConsultaCatalogos();
    }

    descargarReporte(): void {
        if (this.estaVacio(this.mfiltros.finicio) || this.estaVacio(this.mfiltros.ffin)) {
            return;
        }
        this.jasper.nombreReporteJasper = '13/activosfijosestadoasignado.jasper';
        this.jasper.nombreArchivo = 'ESTADO_ACTIVOS_FIJOS_ASIGNADOS';
        this.jasper.parametros.fcomprainicio = this.fechaToInteger(this.mfiltros.finicio);
        this.jasper.parametros.fcomprafin = this.fechaToInteger(this.mfiltros.ffin);
        this.jasper.parametros.codsucursal = this.mcampos.csucursalactivo;
        this.jasper.parametros.clasificacion = 'BODEGA ACTIVOS';
        this.jasper.parametros.entregado = this.mcampos.automatico;
        this.jasper.generaReporteCore();
    }
}
