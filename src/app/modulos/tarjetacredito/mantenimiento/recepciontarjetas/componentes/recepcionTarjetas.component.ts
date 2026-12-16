import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '../../../../../util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { PipesModule } from '@cima/util/pipes/pipes.module';
@Component({
    selector: 'app-recepcion-tarjetas',
    templateUrl: 'recepcionTarjetas.html',
    standalone: true,
    imports: [SharedModule, JasperModule, PipesModule],
})
export class RecepcionTarjetasComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(JasperComponent, { static: false })
    public jasper: JasperComponent;

    public todos = false;

    public mostrargrabar = true;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TtcrOperacion', 'TARJETA', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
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

    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta() {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersona', 'i.pk.cpersona=t.cpersona');
        consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'nabm', 'i.pk.ccatalogo=9415 and i.pk.cdetalle=t.abm');
        consulta.cantidad = 100;
        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {
        this.mfiltros.generoarchivoenvio = 1;
        this.mfiltrosesp.enviasucursal = 'is null or enviasucursal = 0';
        this.mfiltrosesp.recibeplastico = 'is null or recibeplastico = 0';
        this.mfiltros.fcargaarchivotarjeta = this.fechaToInteger(this.mcampos.fcargaarchivotarjeta);
    }

    validaFiltrosConsulta(): boolean {
        if (this.estaVacio(this.mcampos.fcargaarchivotarjeta)) {
            this.mostrarMensajeError('FECHA DE RECEPCIÓN REQUERIDO.');
            return false;
        }
        return true;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.lmantenimiento = [];
        this.crearDtoMantenimiento();
        super.grabar();
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        if (resp.cod == 'OK') {
            this.mostrargrabar = false;
        }
    }

    seleccionarTodos() {
        for (const i in this.lregistros) {
            if (this.lregistros.hasOwnProperty(i)) {
                this.lregistros[i].recibeplastico = this.todos;
            }
        }
    }

    descargarReporte(): void {
        if (this.estaVacio(this.mfiltros.fcargaarchivotarjeta)) {
            return;
        }
        this.jasper.nombreReporteJasper = '37/recepcionfisica.jasper';
        this.jasper.nombreArchivo = 'RECEPCION_FISICA';
        this.jasper.parametros.frecepcion = this.appService.dtoServicios.mradicacion.ftrabajo; // es la fecha que graba la recepcion

        this.jasper.generaReporteCore();
    }

}
